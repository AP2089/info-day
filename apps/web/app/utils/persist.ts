import { watch } from 'vue';
import type { ZodType } from 'zod';

const PREFIX = 'infoday:';

export function storageKey(key: string): string {
  return `${PREFIX}${key}`;
}

function clientStorage(): Storage | null {
  if (!import.meta.client) return null;
  try {
    return localStorage;
  } catch {
    return null;
  }
}

/** Читает состояние из storage; повреждённые или устаревшие данные игнорируются. */
export function loadPersisted<T>(
  key: string,
  schema: ZodType<T>,
  storage: Storage | null = clientStorage(),
): T | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(storageKey(key));
    if (!raw) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (!parsed.success) console.warn(`[persist] ${key}: данные не прошли проверку и сброшены`);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * Сначала читает localStorage и применяет данные, затем подписывается на запись.
 * Пустой стартовый state не должен затирать ключи `infoday:*` до успешной гидрации.
 */
export function hydrateAndPersist<T>(
  key: string,
  schema: ZodType<T>,
  apply: (data: T) => void,
  source: () => T,
  storage: Storage | null = clientStorage(),
): void {
  if (!storage) return;

  let hydrated = false;
  const saved = loadPersisted(key, schema, storage);
  if (saved !== null) apply(saved);
  hydrated = true;

  watch(
    source,
    (value) => {
      if (!hydrated) return;
      try {
        storage.setItem(storageKey(key), JSON.stringify(value));
      } catch (error) {
        console.warn(`[persist] ${key}: не удалось сохранить`, error);
      }
    },
    { deep: true },
  );
}
