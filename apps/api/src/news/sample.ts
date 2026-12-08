import { readFileSync } from 'node:fs';
import { z } from 'zod';
import type { NewsItem } from './types.js';

// Путь считается от модуля: src/news и dist/news одинаково лежат на два уровня ниже apps/api.
const SAMPLE_FILE = new URL('../../data/news.sample.json', import.meta.url);

const SOURCE = 'Пример данных InfoDay';
const LINK_BASE = 'https://example.com/infoday-sample/';

const sampleFileSchema = z.array(
  z.object({
    title: z.string().min(1),
    summary: z.string(),
    categories: z.array(z.string()),
  }),
);

let cache: z.infer<typeof sampleFileSchema> | null = null;

function readSamples() {
  cache ??= sampleFileSchema.parse(JSON.parse(readFileSync(SAMPLE_FILE, 'utf8')));
  return cache;
}

export function loadSampleNews(now = new Date()): NewsItem[] {
  return readSamples().map((sample, index) => ({
    ...sample,
    id: `sample-${index + 1}`,
    link: `${LINK_BASE}${index + 1}`,
    source: SOURCE,
    publishedAt: new Date(now.getTime() - index * 45 * 60 * 1000).toISOString(),
    isSample: true,
  }));
}
