<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDayStore } from '~/stores/day';
import { useHabitsStore, type Habit } from '~/stores/habits';
import { addDays, formatDayShort } from '~/utils/date';
import { pluralRu } from '~/utils/plural';

const day = useDayStore();
const habits = useHabitsStore();
const { show } = useToast();

const newName = ref('');
const addError = ref<string | null>(null);
const editingId = ref<string | null>(null);
const editName = ref('');
const editError = ref<string | null>(null);
const confirmDeleteId = ref<string | null>(null);

const history = computed(() => Array.from({ length: 7 }, (_, i) => addDays(day.selected, i - 6)));
const doneCount = computed(
  () => habits.habits.filter((habit) => habits.isDone(habit.id, day.selected)).length,
);
const dayLabel = computed(() => (day.isToday ? 'сегодня' : formatDayShort(day.selected)));

function add() {
  addError.value = habits.addHabit(newName.value);
  if (addError.value) return;
  show(`Привычка «${newName.value.trim()}» добавлена`);
  newName.value = '';
}

function toggle(habit: Habit) {
  const done = habits.toggle(habit.id, day.selected);
  if (done === null) {
    show('Нельзя отметить привычку в будущем дне', 'error');
    return;
  }
  show(
    done
      ? `«${habit.name}» выполнена — ${dayLabel.value}`
      : `Отметка «${habit.name}» снята — ${dayLabel.value}`,
    done ? 'success' : 'info',
  );
}

function startEdit(habit: Habit) {
  editingId.value = habit.id;
  editName.value = habit.name;
  editError.value = null;
}

function saveEdit(habit: Habit) {
  editError.value = habits.renameHabit(habit.id, editName.value);
  if (editError.value) return;
  editingId.value = null;
  show('Название привычки обновлено');
}

function remove(habit: Habit) {
  habits.removeHabit(habit.id);
  confirmDeleteId.value = null;
  show(`Привычка «${habit.name}» удалена вместе с историей`, 'info');
}
</script>

<template>
  <TileCard
    title="Привычки"
    icon="✅"
    :subtitle="
      habits.habits.length
        ? `Выполнено ${doneCount} из ${habits.habits.length} — ${dayLabel}`
        : 'Отметки привязаны к выбранному дню'
    "
  >
    <form class="mb-3" novalidate @submit.prevent="add">
      <div class="flex gap-2">
        <input
          v-model="newName"
          type="text"
          maxlength="80"
          placeholder="Новая привычка, например «Зарядка»"
          aria-label="Название новой привычки"
          class="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-teal-200"
          @input="addError = null"
        />
        <button
          type="submit"
          class="rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700"
        >
          Добавить
        </button>
      </div>
      <p v-if="addError" class="mt-1 text-sm text-rose-600" role="alert">{{ addError }}</p>
    </form>

    <p v-if="day.isFuture" class="mb-3 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">
      Выбран будущий день — отметки можно ставить только за сегодня и прошлые дни.
    </p>

    <div
      v-if="!habits.habits.length"
      class="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500"
    >
      Привычек пока нет. Добавьте первую — она сохранится после перезагрузки.
    </div>

    <ul v-else class="space-y-2">
      <li
        v-for="habit in habits.habits"
        :key="habit.id"
        class="rounded-xl border border-slate-200 p-3"
      >
        <div class="flex items-center gap-3">
          <button
            type="button"
            class="flex size-7 shrink-0 items-center justify-center rounded-lg border-2 transition disabled:cursor-not-allowed disabled:opacity-40"
            :class="
              habits.isDone(habit.id, day.selected)
                ? 'border-emerald-500 bg-emerald-500 text-white'
                : 'border-slate-300 hover:border-emerald-400'
            "
            :disabled="day.isFuture"
            :aria-pressed="habits.isDone(habit.id, day.selected)"
            :aria-label="`Отметить «${habit.name}» за ${dayLabel}`"
            @click="toggle(habit)"
          >
            <span v-if="habits.isDone(habit.id, day.selected)">✓</span>
          </button>

          <form
            v-if="editingId === habit.id"
            class="flex min-w-0 flex-1 gap-2"
            novalidate
            @submit.prevent="saveEdit(habit)"
          >
            <input
              v-model="editName"
              type="text"
              maxlength="80"
              aria-label="Новое название"
              class="min-w-0 flex-1 rounded-lg border border-slate-300 px-2 py-1 text-sm"
              @keydown.esc="editingId = null"
            />
            <button type="submit" class="text-sm text-teal-700 hover:underline">OK</button>
            <button
              type="button"
              class="text-sm text-slate-500 hover:underline"
              @click="editingId = null"
            >
              Отмена
            </button>
          </form>
          <div v-else class="min-w-0 flex-1">
            <p class="truncate font-medium text-slate-900">{{ habit.name }}</p>
            <p class="text-xs text-slate-500">
              Серия: {{ habits.streak(habit.id, day.selected) }}
              {{ pluralRu(habits.streak(habit.id, day.selected), ['день', 'дня', 'дней']) }} · всего
              {{ habits.totalDone(habit.id) }}
            </p>
          </div>

          <template v-if="editingId !== habit.id">
            <template v-if="confirmDeleteId === habit.id">
              <button
                type="button"
                class="text-sm text-rose-600 hover:underline"
                @click="remove(habit)"
              >
                Удалить
              </button>
              <button
                type="button"
                class="text-sm text-slate-500 hover:underline"
                @click="confirmDeleteId = null"
              >
                Нет
              </button>
            </template>
            <template v-else>
              <button
                type="button"
                class="rounded p-1 text-slate-400 hover:text-slate-700"
                :aria-label="`Переименовать «${habit.name}»`"
                @click="startEdit(habit)"
              >
                ✎
              </button>
              <button
                type="button"
                class="rounded p-1 text-slate-400 hover:text-rose-600"
                :aria-label="`Удалить «${habit.name}»`"
                @click="confirmDeleteId = habit.id"
              >
                ✕
              </button>
            </template>
          </template>
        </div>
        <p
          v-if="editingId === habit.id && editError"
          class="mt-1 text-sm text-rose-600"
          role="alert"
        >
          {{ editError }}
        </p>

        <div class="mt-2 flex gap-1" aria-label="История за 7 дней">
          <button
            v-for="date in history"
            :key="date"
            type="button"
            class="flex-1 rounded py-1 text-center text-[11px] leading-tight"
            :class="[
              habits.isDone(habit.id, date)
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-slate-100 text-slate-400',
              date === day.selected ? 'ring-2 ring-teal-400' : '',
            ]"
            :title="formatDayShort(date)"
            @click="day.select(date)"
          >
            {{ Number(date.slice(-2)) }}
          </button>
        </div>
      </li>
    </ul>
  </TileCard>
</template>
