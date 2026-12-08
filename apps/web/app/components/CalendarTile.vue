<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useDayStore } from '~/stores/day';
import { useHabitsStore } from '~/stores/habits';
import { formatDayLong, formatMonth, monthGrid, parseISODate } from '~/utils/date';

const day = useDayStore();
const habits = useHabitsStore();

const initial = parseISODate(day.selected);
const view = ref({ year: initial.getFullYear(), month: initial.getMonth() });

// День можно выбрать и вне календаря (история привычки), тогда сетка переходит на его месяц.
watch(
  () => day.selected,
  (selected) => {
    const date = parseISODate(selected);
    if (date.getFullYear() !== view.value.year || date.getMonth() !== view.value.month) {
      view.value = { year: date.getFullYear(), month: date.getMonth() };
    }
  },
);

const cells = computed(() => monthGrid(view.value.year, view.value.month));
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

function shiftMonth(delta: number) {
  const date = new Date(view.value.year, view.value.month + delta, 1);
  view.value = { year: date.getFullYear(), month: date.getMonth() };
}

const showsToday = computed(() => {
  const today = parseISODate(day.today);
  return today.getFullYear() === view.value.year && today.getMonth() === view.value.month;
});

function goToday() {
  day.goToday();
  const today = parseISODate(day.today);
  view.value = { year: today.getFullYear(), month: today.getMonth() };
}

function cellClass(date: string) {
  if (date === day.selected) return 'bg-teal-600 font-semibold text-white';
  if (date === day.today) return 'border border-teal-400 text-teal-700';
  if (date > day.today) return 'text-slate-400 hover:bg-slate-100';
  return 'text-slate-700 hover:bg-slate-100';
}
</script>

<template>
  <TileCard
    title="Календарь"
    icon="📅"
    :subtitle="`${formatDayLong(day.selected)} · после перезагрузки снова сегодня`"
  >
    <template #actions>
      <button
        v-if="!day.isToday || !showsToday"
        type="button"
        class="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
        @click="goToday"
      >
        Сегодня
      </button>
    </template>

    <div class="mb-2 flex items-center justify-between">
      <button
        type="button"
        class="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100"
        aria-label="Предыдущий месяц"
        @click="shiftMonth(-1)"
      >
        ‹
      </button>
      <span class="text-sm font-medium text-slate-800">
        {{ formatMonth(view.year, view.month) }}
      </span>
      <button
        type="button"
        class="rounded-lg px-2 py-1 text-slate-600 hover:bg-slate-100"
        aria-label="Следующий месяц"
        @click="shiftMonth(1)"
      >
        ›
      </button>
    </div>

    <div class="grid grid-cols-7 gap-1 text-center text-xs text-slate-500">
      <span v-for="weekday in WEEKDAYS" :key="weekday" class="py-1">{{ weekday }}</span>
    </div>
    <div class="grid grid-cols-7 gap-1">
      <template v-for="(date, index) in cells" :key="date ?? `empty-${index}`">
        <span v-if="!date" />
        <button
          v-else
          type="button"
          class="relative aspect-square rounded-lg text-sm transition"
          :class="cellClass(date)"
          :aria-pressed="date === day.selected"
          :aria-label="formatDayLong(date)"
          @click="day.select(date)"
        >
          {{ Number(date.slice(-2)) }}
          <span
            v-if="habits.markedDays.has(date)"
            class="absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full"
            :class="date === day.selected ? 'bg-white' : 'bg-emerald-500'"
          />
        </button>
      </template>
    </div>
    <p class="mt-2 text-xs text-slate-500">
      <span class="mr-1 inline-block size-1.5 rounded-full bg-emerald-500 align-middle" />
      — в этот день есть выполненные привычки
    </p>
  </TileCard>
</template>
