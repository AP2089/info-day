import { splitISODate } from './date';

export type ZodiacSign = {
  id: string;
  name: string;
  symbol: string;
  /** Последний день знака в формате [месяц, день]. */
  until: [number, number];
};

// Порядок по году: Козерог закрывает и начало, и конец года.
export const ZODIAC_SIGNS: ZodiacSign[] = [
  { id: 'capricorn', name: 'Козерог', symbol: '♑', until: [1, 19] },
  { id: 'aquarius', name: 'Водолей', symbol: '♒', until: [2, 18] },
  { id: 'pisces', name: 'Рыбы', symbol: '♓', until: [3, 20] },
  { id: 'aries', name: 'Овен', symbol: '♈', until: [4, 19] },
  { id: 'taurus', name: 'Телец', symbol: '♉', until: [5, 20] },
  { id: 'gemini', name: 'Близнецы', symbol: '♊', until: [6, 20] },
  { id: 'cancer', name: 'Рак', symbol: '♋', until: [7, 22] },
  { id: 'leo', name: 'Лев', symbol: '♌', until: [8, 22] },
  { id: 'virgo', name: 'Дева', symbol: '♍', until: [9, 22] },
  { id: 'libra', name: 'Весы', symbol: '♎', until: [10, 22] },
  { id: 'scorpio', name: 'Скорпион', symbol: '♏', until: [11, 21] },
  { id: 'sagittarius', name: 'Стрелец', symbol: '♐', until: [12, 21] },
  { id: 'capricorn', name: 'Козерог', symbol: '♑', until: [12, 31] },
];

export function zodiacSign(isoDate: string): ZodiacSign {
  const [, month, day] = splitISODate(isoDate);
  return ZODIAC_SIGNS.find(({ until: [m, d] }) => month < m || (month === m && day <= d))!;
}

export function ageOn(birthDate: string, onDate: string): number {
  const [by, bm, bd] = splitISODate(birthDate);
  const [y, m, d] = splitISODate(onDate);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
}
