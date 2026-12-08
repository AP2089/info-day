import type { NewsItem } from '../types/news';
import { detectTopics, topicLabel } from './topics';

export type Vote = 'like' | 'dislike';

/** Сигнал адаптации: отметка пользователя со снимком тем и источника новости. */
export type Signal = {
  itemId: string;
  title: string;
  source: string;
  topics: string[];
  vote: Vote;
  at: string;
  isSample: boolean;
};

/** Начальные параметры и правила изменения. Веса считаются из сигналов, поэтому сброс = очистка сигналов. */
export const RANKING_RULES = {
  interestBoost: 2,
  topicStep: 0.5,
  sourceStep: 0.25,
  weightLimit: 3,
  likeBonus: 1,
  dislikePenalty: -5,
  freshnessMax: 1,
  freshnessHours: 24,
} as const;

export type WeightEntry = { value: number; likes: number; dislikes: number };
export type Weights = {
  topics: Record<string, WeightEntry>;
  sources: Record<string, WeightEntry>;
};

const clamp = (value: number) =>
  Math.max(-RANKING_RULES.weightLimit, Math.min(RANKING_RULES.weightLimit, value));

function bump(map: Record<string, WeightEntry>, key: string, vote: Vote, step: number) {
  const entry = (map[key] ??= { value: 0, likes: 0, dislikes: 0 });
  if (vote === 'like') entry.likes++;
  else entry.dislikes++;
  entry.value = clamp((entry.likes - entry.dislikes) * step);
}

export function computeWeights(signals: Signal[]): Weights {
  const weights: Weights = { topics: {}, sources: {} };
  for (const signal of signals) {
    for (const topic of signal.topics)
      bump(weights.topics, topic, signal.vote, RANKING_RULES.topicStep);
    bump(weights.sources, signal.source, signal.vote, RANKING_RULES.sourceStep);
  }
  return weights;
}

export type FactorKind = 'interest' | 'topic' | 'source' | 'vote' | 'freshness';
export type Factor = { kind: FactorKind; label: string; value: number };

export type RankedNews = NewsItem & {
  topics: string[];
  score: number;
  factors: Factor[];
  matchedInterests: string[];
};

export type RankingInput = {
  interests: string[];
  weights: Weights;
  votes: Record<string, Vote>;
  now?: Date;
};

const round = (value: number) => Math.round(value * 100) / 100;

export function scoreNews(item: NewsItem, input: RankingInput): RankedNews {
  const now = input.now ?? new Date();
  const topics = detectTopics(item);
  const factors: Factor[] = [];

  const matchedInterests = topics.filter((topic) => input.interests.includes(topic));
  for (const topic of matchedInterests) {
    factors.push({
      kind: 'interest',
      label: `Ваш интерес «${topicLabel(topic)}»`,
      value: RANKING_RULES.interestBoost,
    });
  }

  for (const topic of topics) {
    const weight = input.weights.topics[topic]?.value ?? 0;
    if (weight)
      factors.push({
        kind: 'topic',
        label: `Адаптация темы «${topicLabel(topic)}»`,
        value: weight,
      });
  }

  const sourceWeight = input.weights.sources[item.source]?.value ?? 0;
  if (sourceWeight) {
    factors.push({
      kind: 'source',
      label: `Адаптация источника «${item.source}»`,
      value: sourceWeight,
    });
  }

  const vote = input.votes[item.id];
  if (vote === 'like')
    factors.push({
      kind: 'vote',
      label: 'Вы отметили «Интересно»',
      value: RANKING_RULES.likeBonus,
    });
  if (vote === 'dislike')
    factors.push({
      kind: 'vote',
      label: 'Вы отметили «Не интересно»',
      value: RANKING_RULES.dislikePenalty,
    });

  if (item.publishedAt) {
    const hours = (now.getTime() - new Date(item.publishedAt).getTime()) / 3_600_000;
    const freshness =
      RANKING_RULES.freshnessMax * Math.max(0, 1 - hours / RANKING_RULES.freshnessHours);
    if (freshness > 0.01)
      factors.push({ kind: 'freshness', label: 'Свежесть публикации', value: round(freshness) });
  }

  const score = round(factors.reduce((sum, factor) => sum + factor.value, 0));
  return {
    ...item,
    topics,
    score,
    factors: factors.map((f) => ({ ...f, value: round(f.value) })),
    matchedInterests,
  };
}

export function rankNews(items: NewsItem[], input: RankingInput): RankedNews[] {
  return items
    .map((item) => scoreNews(item, input))
    .sort((a, b) => b.score - a.score || (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''));
}

export function explainRank(item: RankedNews): string {
  if (item.matchedInterests.length) {
    return `Совпадает с интересами: ${item.matchedInterests.map(topicLabel).join(', ')}`;
  }
  if (item.factors.some((factor) => factor.kind === 'topic' || factor.kind === 'source')) {
    return 'Нет совпадений с интересами — позицию определили ваши отметки и свежесть';
  }
  return 'Нет совпадений с интересами — позиция только по свежести';
}
