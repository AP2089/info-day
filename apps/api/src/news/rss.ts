import { createHash } from 'node:crypto';
import type { NewsItem } from './types.js';

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  laquo: '«',
  raquo: '»',
  mdash: '—',
  ndash: '–',
  hellip: '…',
};

export function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === '#') {
      const code =
        entity[1].toLowerCase() === 'x'
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : match;
    }
    return ENTITIES[entity.toLowerCase()] ?? match;
  });
}

function cleanText(raw: string): string {
  const withoutCdata = raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  const decoded = decodeEntities(withoutCdata);
  return decodeEntities(decoded.replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function readTags(block: string, tag: string): string[] {
  const pattern = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'gi');
  return [...block.matchAll(pattern)].map((match) => cleanText(match[1]));
}

function readTag(block: string, tag: string): string {
  return readTags(block, tag)[0] ?? '';
}

function toIsoDate(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function newsId(link: string): string {
  return createHash('sha1').update(link).digest('hex').slice(0, 12);
}

/** «Lenta.ru : Новости» → «Lenta.ru», «Naked Science - Feed» → «Naked Science», «3DNews:» → «3DNews». */
export function sourceName(channelTitle: string): string {
  return (channelTitle.split(/\s+[:|—–-]\s+/)[0] ?? '').replace(/[\s:|—–-]+$/, '').trim();
}

export function parseRss(
  xml: string,
  fallbackSource: string,
): { source: string; items: NewsItem[] } {
  const channel = xml.match(/<channel(?:\s[^>]*)?>([\s\S]*?)<item[\s>]/i)?.[1] ?? '';
  const source = sourceName(readTag(channel, 'title')) || fallbackSource;

  const items = [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)]
    .map(([, block]): NewsItem | null => {
      const title = readTag(block, 'title');
      const link = readTag(block, 'link') || readTag(block, 'guid');
      if (!title || !/^https?:\/\//i.test(link)) return null;

      return {
        id: newsId(link),
        title,
        link,
        source,
        publishedAt: toIsoDate(readTag(block, 'pubDate')),
        summary: truncate(readTag(block, 'description'), 280),
        categories: readTags(block, 'category').filter(Boolean),
        isSample: false,
      };
    })
    .filter((item): item is NewsItem => item !== null);

  return { source, items };
}
