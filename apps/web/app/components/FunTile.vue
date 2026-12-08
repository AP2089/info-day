<script setup lang="ts">
import { computed } from 'vue';
import { useDayStore } from '~/stores/day';
import { useFunStore } from '~/stores/fun';
import { useProfileStore } from '~/stores/profile';
import { formatDayShort } from '~/utils/date';
import { affirmationFor, DICE_FACES, horoscopeFor, TAROT_DECK } from '~/utils/fun';

const day = useDayStore();
const fun = useFunStore();
const profile = useProfileStore();
const { show } = useToast();

const dayLabel = computed(() => (day.isToday ? 'сегодня' : formatDayShort(day.selected)));
const affirmation = computed(() => affirmationFor(day.selected));
const horoscope = computed(() =>
  profile.sign ? horoscopeFor(day.selected, profile.sign.id) : null,
);
const card = computed(() => {
  const index = fun.tarot[day.selected];
  return index === undefined ? null : TAROT_DECK[index];
});
const dice = computed(() => fun.dice[day.selected] ?? null);

function draw() {
  if (fun.drawTarot(day.selected)) show(`Карта Таро на ${dayLabel.value}: «${card.value?.name}»`);
}

function roll() {
  if (fun.rollDice(day.selected)) show(`На кубике выпало ${dice.value} — ${dayLabel.value}`);
}
</script>

<template>
  <TileCard
    title="Развлечения"
    icon="🔮"
    badge="для развлечения"
    :subtitle="`Установка, гороскоп, Таро и кубик — ${dayLabel}`"
  >
    <div class="grid gap-3 sm:grid-cols-2">
      <div class="rounded-xl bg-teal-50 p-3 sm:col-span-2">
        <p class="text-xs font-medium uppercase tracking-wide text-teal-700">Установка дня</p>
        <p class="mt-1 text-slate-900">{{ affirmation }}</p>
      </div>

      <div class="rounded-xl bg-teal-50 p-3 sm:col-span-2">
        <p class="text-xs font-medium uppercase tracking-wide text-teal-700">
          Гороскоп{{ profile.sign ? ` · ${profile.sign.symbol} ${profile.sign.name}` : '' }}
        </p>
        <p v-if="horoscope" class="mt-1 text-slate-900">{{ horoscope }}</p>
        <p v-else class="mt-1 text-sm text-slate-500">
          Укажите дату рождения в профиле — гороскоп строится по знаку зодиака.
        </p>
      </div>

      <div class="flex flex-col rounded-xl border border-slate-200 p-3">
        <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Карта Таро</p>
        <div v-if="card" class="mt-2 flex flex-1 items-start gap-3">
          <span class="text-4xl" aria-hidden="true">{{ card.symbol }}</span>
          <div>
            <p class="font-semibold text-slate-900">{{ card.name }}</p>
            <p class="text-sm text-slate-600">{{ card.meaning }}</p>
          </div>
        </div>
        <button
          v-else
          type="button"
          class="mt-2 flex-1 rounded-lg border-2 border-dashed border-teal-300 py-4 text-sm font-medium text-teal-700 hover:bg-teal-50"
          @click="draw"
        >
          🂠 Вытянуть карту
        </button>
      </div>

      <div class="flex flex-col rounded-xl border border-slate-200 p-3">
        <p class="text-xs font-medium uppercase tracking-wide text-slate-500">Кубик</p>
        <div v-if="dice" class="mt-2 flex flex-1 items-center gap-3">
          <span class="text-5xl leading-none text-slate-800" aria-hidden="true">
            {{ DICE_FACES[dice - 1] }}
          </span>
          <p class="text-slate-900">
            Выпало <span class="font-semibold">{{ dice }}</span>
          </p>
        </div>
        <button
          v-else
          type="button"
          class="mt-2 flex-1 rounded-lg border-2 border-dashed border-teal-300 py-4 text-sm font-medium text-teal-700 hover:bg-teal-50"
          @click="roll"
        >
          🎲 Бросить кубик
        </button>
      </div>
    </div>

    <p class="mt-3 text-xs text-slate-500">
      Правило: одна карта и один бросок на каждый день. Результат закрепляется за днём и
      сохраняется; чтобы получить новый, выберите другой день в календаре.
    </p>
  </TileCard>
</template>
