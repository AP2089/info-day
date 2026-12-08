import { z } from 'zod';
import { isValidISODate, todayISO } from './date';
import { ageOn } from './zodiac';

export const MAX_AGE = 120;

export function birthDateSchema(today = todayISO()) {
  return z
    .string({ required_error: 'Укажите дату рождения' })
    .trim()
    .min(1, 'Укажите дату рождения')
    .refine(isValidISODate, 'Дата должна быть в формате ГГГГ-ММ-ДД и существовать в календаре')
    .refine((value) => value <= today, 'Дата рождения не может быть в будущем')
    .refine(
      (value) => ageOn(value, today) <= MAX_AGE,
      `Возраст не может быть больше ${MAX_AGE} лет`,
    );
}

export function validateBirthDate(value: string, today = todayISO()): string | null {
  const result = birthDateSchema(today).safeParse(value);
  return result.success ? null : (result.error.issues[0]?.message ?? 'Некорректная дата');
}
