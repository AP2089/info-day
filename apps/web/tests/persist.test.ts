import { effectScope, nextTick, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { hydrateAndPersist, loadPersisted, storageKey } from '../app/utils/persist';

function memoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (key) => (map.has(key) ? map.get(key)! : null),
    setItem: (key, value) => {
      map.set(key, String(value));
    },
    removeItem: (key) => {
      map.delete(key);
    },
    key: (index) => [...map.keys()][index] ?? null,
  };
}

const schema = z.object({
  birthDate: z.string().nullable(),
  interests: z.array(z.string()),
});

describe('persist', () => {
  it('не затирает существующий ключ пустым state до гидрации и пишет только после изменения', async () => {
    const storage = memoryStorage();
    const key = storageKey('profile');
    storage.setItem(key, JSON.stringify({ birthDate: '1990-05-10', interests: ['tech'] }));

    const birthDate = ref<string | null>(null);
    const interests = ref<string[]>([]);
    const scope = effectScope();

    scope.run(() => {
      hydrateAndPersist(
        'profile',
        schema,
        (saved) => {
          birthDate.value = saved.birthDate;
          interests.value = saved.interests;
        },
        () => ({ birthDate: birthDate.value, interests: interests.value }),
        storage,
      );
    });

    expect(birthDate.value).toBe('1990-05-10');
    expect(interests.value).toEqual(['tech']);
    expect(JSON.parse(storage.getItem(key)!)).toEqual({
      birthDate: '1990-05-10',
      interests: ['tech'],
    });

    interests.value = ['tech', 'sport'];
    await nextTick();
    expect(JSON.parse(storage.getItem(key)!).interests).toEqual(['tech', 'sport']);

    scope.stop();
  });

  it('игнорирует битый JSON без падения', () => {
    const storage = memoryStorage();
    storage.setItem(storageKey('profile'), '{not-json');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(loadPersisted('profile', schema, storage)).toBeNull();
    warn.mockRestore();
  });
});
