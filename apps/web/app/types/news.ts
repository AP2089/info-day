export type NewsItem = {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string | null;
  summary: string;
  categories: string[];
  isSample: boolean;
};

export type NewsStatus = 'ok' | 'partial' | 'unavailable' | 'sample';

export type FeedReport = {
  url: string;
  source: string | null;
  ok: boolean;
  count: number;
  error?: string;
};

export type NewsResponse = {
  status: NewsStatus;
  message: string | null;
  fetchedAt: string;
  feeds: FeedReport[];
  items: NewsItem[];
};
