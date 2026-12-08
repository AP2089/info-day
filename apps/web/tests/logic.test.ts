import { describe, expect, it } from 'vitest';
import type { NewsItem } from '../app/types/news';
import { validateBirthDate } from '../app/utils/profile';
import { computeWeights, rankNews, RANKING_RULES, type Signal } from '../app/utils/ranking';
import { detectTopics } from '../app/utils/topics';
import { ageOn, zodiacSign } from '../app/utils/zodiac';

const news = (id: string, title: string, source = 'Лента'): NewsItem => ({
  id,
  title,
  link: `https://example.org/${id}`,
  source,
  publishedAt: null,
  summary: '',
  categories: [],
  isSample: false,
});

const signal = (item: NewsItem, vote: Signal['vote']): Signal => ({
  itemId: item.id,
  title: item.title,
  source: item.source,
  topics: detectTopics(item),
  vote,
  at: new Date().toISOString(),
  isSample: false,
});

describe('профиль', () => {
  it('считает возраст и знак зодиака', () => {
    expect(ageOn('2000-12-09', '2026-12-08')).toBe(25);
    expect(ageOn('2000-12-08', '2026-12-08')).toBe(26);
    expect(zodiacSign('2000-12-25').name).toBe('Козерог');
    expect(zodiacSign('2000-01-19').name).toBe('Козерог');
    expect(zodiacSign('2000-01-20').name).toBe('Водолей');
    expect(zodiacSign('2000-08-23').name).toBe('Дева');
  });

  it('валидирует дату рождения', () => {
    const today = '2026-12-08';
    expect(validateBirthDate('1990-05-10', today)).toBeNull();
    expect(validateBirthDate('', today)).toMatch(/Укажите/);
    expect(validateBirthDate('2023-02-30', today)).toMatch(/календаре/);
    expect(validateBirthDate('2027-01-01', today)).toMatch(/будущем/);
    expect(validateBirthDate('1800-01-01', today)).toMatch(/120/);
  });
});

describe('темы', () => {
  it('не путает «Владимир» с темой «В мире»', () => {
    expect(detectTopics(news('1', 'Владимир прошёл тренировку'))).not.toContain('world');
    expect(detectTopics(news('2', 'Новости в мире: переговоры'))).toContain('world');
  });
});

describe('ранжирование и адаптация', () => {
  const sport = news('sport', 'Сборная выиграла матч чемпионата', 'Спорт-ленту');
  const tech = news('tech', 'Нейросеть научилась писать программы', 'Хабр');
  const items = [sport, tech];

  it('интерес поднимает совпадающую новость', () => {
    const empty = { interests: [], weights: computeWeights([]), votes: {} };
    const withTech = { ...empty, interests: ['tech'] };
    expect(rankNews([tech, sport], empty)[0].score).toBe(0);
    const ranked = rankNews(items, withTech);
    expect(ranked[0].id).toBe('tech');
    expect(ranked[0].factors[0]).toMatchObject({
      kind: 'interest',
      value: RANKING_RULES.interestBoost,
    });
  });

  it('«Не интересно» меняет веса и опускает тему', () => {
    const signals = [signal(tech, 'dislike')];
    const weights = computeWeights(signals);
    expect(weights.topics.tech.value).toBe(-RANKING_RULES.topicStep);
    expect(weights.sources['Хабр'].value).toBe(-RANKING_RULES.sourceStep);
    const ranked = rankNews(items, { interests: ['tech'], weights, votes: { tech: 'dislike' } });
    expect(ranked[0].id).toBe('sport');
  });

  it('веса ограничены пределом', () => {
    const many = Array.from({ length: 20 }, (_, i) => signal(news(`s${i}`, 'Футбол'), 'like'));
    expect(computeWeights(many).topics.sport.value).toBe(RANKING_RULES.weightLimit);
  });
});
