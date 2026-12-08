import type { AppConfig } from '../config.js';
import { parseRss } from './rss.js';
import { loadSampleNews } from './sample.js';
import type { FeedReport, NewsItem, NewsResponse } from './types.js';

export type FetchText = (url: string, timeoutMs: number) => Promise<string>;

export const fetchText: FetchText = async (url, timeoutMs) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'User-Agent': 'InfoDay/0.1 (+prototype)', Accept: 'application/rss+xml, text/xml' },
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.text();
};

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.name === 'TimeoutError' ? 'таймаут' : error.message;
  }
  return 'неизвестная ошибка';
}

/** Берёт свежие записи из лент по очереди, чтобы одна объёмная лента не вытеснила остальные. */
function interleave(lists: NewsItem[][], limit: number): NewsItem[] {
  const seen = new Set<string>();
  const result: NewsItem[] = [];
  for (let round = 0; result.length < limit && lists.some((list) => round < list.length); round++) {
    for (const list of lists) {
      const item = list[round];
      if (!item || seen.has(item.link)) continue;
      seen.add(item.link);
      result.push(item);
      if (result.length === limit) break;
    }
  }
  return result;
}

export async function getNews(
  config: Pick<AppConfig, 'feeds' | 'newsMode' | 'newsTimeoutMs'>,
  limit: number,
  fetcher: FetchText = fetchText,
): Promise<NewsResponse> {
  const fetchedAt = new Date().toISOString();

  if (config.newsMode === 'sample') {
    return {
      status: 'sample',
      message: 'Включён режим примеров (NEWS_MODE=sample). Это не реальные новости.',
      fetchedAt,
      feeds: [],
      items: loadSampleNews().slice(0, limit),
    };
  }

  const results = await Promise.allSettled(
    config.feeds.map(async (url) =>
      parseRss(await fetcher(url, config.newsTimeoutMs), new URL(url).hostname),
    ),
  );

  const feeds: FeedReport[] = [];
  const perFeed: NewsItem[][] = [];

  results.forEach((result, index) => {
    const url = config.feeds[index];
    if (result.status === 'rejected') {
      feeds.push({ url, source: null, ok: false, count: 0, error: errorMessage(result.reason) });
      return;
    }
    feeds.push({ url, source: result.value.source, ok: true, count: result.value.items.length });
    perFeed.push(
      [...result.value.items].sort((a, b) =>
        (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''),
      ),
    );
  });

  const items = interleave(perFeed, limit);

  if (!items.length) {
    return {
      status: 'unavailable',
      message: 'Источники новостей недоступны. Показаны примеры данных — это не реальные новости.',
      fetchedAt,
      feeds,
      items: loadSampleNews().slice(0, limit),
    };
  }

  const failed = feeds.filter((feed) => !feed.ok).length;
  return {
    status: failed ? 'partial' : 'ok',
    message: failed ? `Часть источников недоступна (${failed} из ${feeds.length}).` : null,
    fetchedAt,
    feeds,
    items,
  };
}
