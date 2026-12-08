import 'dotenv/config';
import { z } from 'zod';

export const DEFAULT_FEEDS = [
  'https://lenta.ru/rss/news',
  'https://tass.ru/rss/v2.xml',
  'https://feeds.bbci.co.uk/russian/rss.xml',
  'https://3dnews.ru/news/rss/',
  'https://naked-science.ru/feed',
];

const csv = (value: string | undefined) =>
  (value ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  NEWS_RSS_FEEDS: z.string().optional(),
  NEWS_MODE: z.enum(['live', 'sample']).default('live'),
  NEWS_TIMEOUT_MS: z.coerce.number().int().positive().default(8000),
});

export type AppConfig = {
  port: number;
  corsOrigins: string[];
  feeds: string[];
  newsMode: 'live' | 'sample';
  newsTimeoutMs: number;
};

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.parse(env);
  const feeds = csv(parsed.NEWS_RSS_FEEDS);

  return {
    port: parsed.PORT,
    corsOrigins: csv(parsed.CORS_ORIGIN),
    feeds: feeds.length ? feeds : DEFAULT_FEEDS,
    newsMode: parsed.NEWS_MODE,
    newsTimeoutMs: parsed.NEWS_TIMEOUT_MS,
  };
}
