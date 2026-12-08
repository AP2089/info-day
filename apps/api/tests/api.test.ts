import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import type { AppConfig } from '../src/config.js';
import { parseRss, sourceName } from '../src/news/rss.js';

const RSS = `<?xml version="1.0"?>
<rss><channel><title>Тестовая лента</title>
<item><title><![CDATA[Новость &laquo;про спорт&raquo;]]></title><link>https://example.org/1</link>
<pubDate>Tue, 08 Dec 2026 10:00:00 +0300</pubDate><category>Спорт</category>
<description><![CDATA[<p>Описание</p>]]></description></item>
<item><title>Без ссылки</title></item>
</channel></rss>`;

const config: AppConfig = {
  port: 0,
  corsOrigins: ['http://localhost:3000'],
  feeds: ['https://feed.test/rss'],
  newsMode: 'live',
  newsTimeoutMs: 1000,
};

describe('parseRss', () => {
  it('нормализует элементы и пропускает записи без ссылки', () => {
    const { source, items } = parseRss(RSS, 'fallback');
    expect(source).toBe('Тестовая лента');
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({
      title: 'Новость «про спорт»',
      link: 'https://example.org/1',
      categories: ['Спорт'],
      summary: 'Описание',
      isSample: false,
    });
  });
});

describe('sourceName', () => {
  it('убирает служебные хвосты из названия канала', () => {
    expect(sourceName('Lenta.ru : Новости')).toBe('Lenta.ru');
    expect(sourceName('Naked Science - Feed')).toBe('Naked Science');
    expect(sourceName('3DNews:')).toBe('3DNews');
    expect(sourceName('ТАСС')).toBe('ТАСС');
  });
});

describe('API', () => {
  it('GET /api/health', async () => {
    const res = await request(createApp(config)).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/news отдаёт реальные элементы из ленты', async () => {
    const app = createApp(config, async () => RSS);
    const res = await request(app).get('/api/news').set('Origin', 'http://localhost:3000');
    expect(res.status).toBe(200);
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(res.body.status).toBe('ok');
    expect(res.body.items[0].isSample).toBe(false);
  });

  it('GET /api/news при недоступном источнике честно отдаёт примеры', async () => {
    const app = createApp(config, async () => {
      throw new Error('HTTP 503');
    });
    const res = await request(app).get('/api/news');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('unavailable');
    expect(res.body.feeds[0]).toMatchObject({ ok: false, error: 'HTTP 503' });
    expect(res.body.items.every((item: { isSample: boolean }) => item.isSample)).toBe(true);
  });

  it('GET /api/news при NEWS_MODE=sample отдаёт примеры из data/', async () => {
    const res = await request(createApp({ ...config, newsMode: 'sample' })).get('/api/news');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('sample');
    expect(res.body.items.length).toBeGreaterThan(0);
    expect(res.body.items.every((item: { isSample: boolean }) => item.isSample)).toBe(true);
  });

  it('GET /api/news валидирует limit', async () => {
    const res = await request(createApp(config)).get('/api/news?limit=0');
    expect(res.status).toBe(400);
  });
});
