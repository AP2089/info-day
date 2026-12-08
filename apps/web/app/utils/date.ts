export type ISODate = string;

const pad = (value: number) => String(value).padStart(2, '0');

export function toISODate(date: Date): ISODate {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function splitISODate(value: ISODate): [year: number, month: number, day: number] {
  const [year = NaN, month = NaN, day = NaN] = value.split('-').map(Number);
  return [year, month, day];
}

export function parseISODate(value: ISODate): Date {
  const [year, month, day] = splitISODate(value);
  return new Date(year, month - 1, day);
}

export function todayISO(now = new Date()): ISODate {
  return toISODate(now);
}

export function addDays(value: ISODate, days: number): ISODate {
  const date = parseISODate(value);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = splitISODate(value);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function formatDayLong(value: ISODate): string {
  return new Intl.DateTimeFormat('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseISODate(value));
}

export function formatDayShort(value: ISODate): string {
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(
    parseISODate(value),
  );
}

export function formatMonth(year: number, month: number): string {
  const label = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' }).format(
    new Date(year, month, 1),
  );
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Сетка месяца с понедельника: null — пустые клетки до первого числа. */
export function monthGrid(year: number, month: number): Array<ISODate | null> {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<ISODate | null> = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(toISODate(new Date(year, month, day)));
  }
  return cells;
}

export function formatRelativeTime(iso: string | null, now = new Date()): string {
  if (!iso) return 'время не указано';
  const minutes = Math.round((now.getTime() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return 'только что';
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ч назад`;
  return new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short' }).format(new Date(iso));
}

/** Детерминированный хеш строки — для «установки дня» и гороскопа. */
export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
