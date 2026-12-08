import express, { type NextFunction, type Request, type Response } from 'express';
import morgan from 'morgan';
import { z } from 'zod';
import type { AppConfig } from './config.js';
import { fetchText, getNews, type FetchText } from './news/service.js';

const newsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(40),
});

export function createApp(config: AppConfig, fetcher: FetchText = fetchText) {
  const app = express();

  app.disable('x-powered-by');
  if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && config.corsOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  const api = express.Router();

  api.get('/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  api.get('/news', async (req, res, next) => {
    const query = newsQuerySchema.safeParse(req.query);
    if (!query.success) {
      res.status(400).json({ error: 'Некорректные параметры запроса', issues: query.error.issues });
      return;
    }
    try {
      res.json(await getNews(config, query.data.limit, fetcher));
    } catch (error) {
      next(error);
    }
  });

  app.use('/api', api);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Не найдено' });
  });

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error(error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  });

  return app;
}
