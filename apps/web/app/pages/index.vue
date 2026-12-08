<script setup lang="ts">
import { useDayStore } from '~/stores/day';
import { useProfileStore } from '~/stores/profile';
import { formatDayLong } from '~/utils/date';

const day = useDayStore();
const profile = useProfileStore();
</script>

<template>
  <div class="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-6">
    <header class="mb-4 flex flex-wrap items-end justify-between gap-2 sm:mb-6">
      <div>
        <p class="text-xs font-medium uppercase tracking-wider text-teal-700">Кабинет дня</p>
        <h1 class="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          InfoDay
        </h1>
        <p class="mt-1 text-sm text-slate-500">
          Персональный кабинет: привычки, календарь, новости и развлечения
        </p>
      </div>
      <p class="text-sm text-slate-600">
        <span class="font-medium">{{ formatDayLong(day.selected) }}</span>
        <span
          v-if="!day.isToday"
          class="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-800"
        >
          не сегодня
        </span>
        <span v-if="profile.sign" class="ml-2"
          >{{ profile.sign.symbol }} {{ profile.sign.name }}</span
        >
      </p>
    </header>

    <div class="grid gap-4 lg:grid-cols-3">
      <div class="space-y-4">
        <ProfileTile />
        <CalendarTile />
        <HabitsTile />
      </div>
      <div class="space-y-4 lg:col-span-2">
        <FunTile />
        <div class="grid gap-4 xl:grid-cols-[3fr_2fr]">
          <NewsTile />
          <AdaptationTile class="xl:self-start" />
        </div>
      </div>
    </div>
  </div>
</template>
