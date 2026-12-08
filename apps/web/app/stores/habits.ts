import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { z } from 'zod';
import { addDays, todayISO, type ISODate } from '~/utils/date';
import { hydrateAndPersist } from '~/utils/persist';

export type Habit = { id: string; name: string; createdAt: ISODate };

const habitsSchema = z.object({
  habits: z.array(z.object({ id: z.string(), name: z.string(), createdAt: z.string() })),
  completions: z.record(z.array(z.string())),
});

const MAX_NAME = 60;

export const useHabitsStore = defineStore('habits', () => {
  const habits = ref<Habit[]>([]);
  /** Ключ — день (ГГГГ-ММ-ДД), значение — id привычек, выполненных в этот день. */
  const completions = ref<Record<ISODate, string[]>>({});

  hydrateAndPersist(
    'habits',
    habitsSchema,
    (saved) => {
      habits.value = saved.habits;
      completions.value = saved.completions;
    },
    () => ({ habits: habits.value, completions: completions.value }),
  );

  const markedDays = computed(
    () =>
      new Set(
        Object.entries(completions.value)
          .filter(([, ids]) => ids.length)
          .map(([day]) => day),
      ),
  );

  function validateName(name: string, exceptId?: string): string | null {
    const trimmed = name.trim();
    if (!trimmed) return 'Введите название привычки';
    if (trimmed.length > MAX_NAME) return `Название — не длиннее ${MAX_NAME} символов`;
    const duplicate = habits.value.some(
      (habit) => habit.id !== exceptId && habit.name.toLowerCase() === trimmed.toLowerCase(),
    );
    return duplicate ? 'Такая привычка уже есть' : null;
  }

  function addHabit(name: string): string | null {
    const error = validateName(name);
    if (error) return error;
    // crypto.randomUUID доступен только в secure context, а Docker-версию могут открыть по http.
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    habits.value.push({ id, name: name.trim(), createdAt: todayISO() });
    return null;
  }

  function renameHabit(id: string, name: string): string | null {
    const error = validateName(name, id);
    if (error) return error;
    const habit = habits.value.find((item) => item.id === id);
    if (habit) habit.name = name.trim();
    return null;
  }

  function removeHabit(id: string) {
    habits.value = habits.value.filter((habit) => habit.id !== id);
    for (const [day, ids] of Object.entries(completions.value)) {
      const rest = ids.filter((habitId) => habitId !== id);
      if (rest.length) completions.value[day] = rest;
      else delete completions.value[day];
    }
  }

  function isDone(id: string, day: ISODate): boolean {
    return completions.value[day]?.includes(id) ?? false;
  }

  /** Возвращает новое состояние отметки или null, если день в будущем. */
  function toggle(id: string, day: ISODate): boolean | null {
    if (day > todayISO()) return null;
    const list = completions.value[day] ?? [];
    const done = !list.includes(id);
    const next = done ? [...list, id] : list.filter((habitId) => habitId !== id);
    if (next.length) completions.value[day] = next;
    else delete completions.value[day];
    return done;
  }

  function totalDone(id: string): number {
    return Object.values(completions.value).filter((list) => list.includes(id)).length;
  }

  /** Серия подряд выполненных дней, заканчивающаяся выбранным днём. */
  function streak(id: string, upTo: ISODate): number {
    let count = 0;
    let day = upTo;
    while (isDone(id, day)) {
      count++;
      day = addDays(day, -1);
    }
    return count;
  }

  return {
    habits,
    completions,
    markedDays,
    addHabit,
    renameHabit,
    removeHabit,
    isDone,
    toggle,
    totalDone,
    streak,
  };
});
