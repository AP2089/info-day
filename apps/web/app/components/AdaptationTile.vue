<script setup lang="ts">
import { computed, ref } from 'vue';
import { useAdaptationStore } from '~/stores/adaptation';
import { useProfileStore } from '~/stores/profile';
import { formatRelativeTime } from '~/utils/date';
import { RANKING_RULES, type WeightEntry } from '~/utils/ranking';
import { topicLabel } from '~/utils/topics';

const adaptation = useAdaptationStore();
const profile = useProfileStore();
const reason = useRankingReason();
const { show } = useToast();

const confirmReset = ref(false);

const sortEntries = (map: Record<string, WeightEntry>) =>
  Object.entries(map)
    .filter(([, entry]) => entry.likes || entry.dislikes)
    .sort(([, a], [, b]) => b.value - a.value);

const topicWeights = computed(() => sortEntries(adaptation.weights.topics));
const sourceWeights = computed(() => sortEntries(adaptation.weights.sources));

const formatValue = (value: number) => (value > 0 ? `+${value}` : String(value));

function barStyle(value: number) {
  return { width: `${(Math.abs(value) / RANKING_RULES.weightLimit) * 50}%` };
}

function reset() {
  adaptation.reset();
  confirmReset.value = false;
  reason.value = 'параметры адаптации сброшены к начальным';
  show('Адаптация сброшена: все веса снова равны 0', 'info');
}

function removeSignal(itemId: string, title: string) {
  adaptation.removeSignal(itemId);
  reason.value = `удалён сигнал по «${title}»`;
  show('Сигнал удалён, веса пересчитаны', 'info');
}
</script>

<template>
  <TileCard title="Адаптация подборки" icon="🎛️" subtitle="Что и почему меняет порядок новостей">
    <template #actions>
      <template v-if="confirmReset">
        <div class="flex gap-2">
          <button
            type="button"
            class="rounded-lg bg-rose-600 px-3 py-1 text-sm text-white hover:bg-rose-700"
            @click="reset"
          >
            Сбросить
          </button>
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-3 py-1 text-sm hover:bg-slate-50"
            @click="confirmReset = false"
          >
            Отмена
          </button>
        </div>
      </template>
      <button
        v-else
        type="button"
        class="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        :disabled="adaptation.isPristine"
        @click="confirmReset = true"
      >
        Сбросить
      </button>
    </template>

    <div class="space-y-4 text-sm">
      <details class="rounded-xl bg-slate-50 p-3">
        <summary class="cursor-pointer font-medium text-slate-800">
          Правила и начальные параметры
        </summary>
        <ul class="mt-2 list-disc space-y-1 pl-5 text-slate-600">
          <li>Совпадение темы новости с интересом профиля: +{{ RANKING_RULES.interestBoost }}.</li>
          <li>
            «Интересно» / «Не интересно»: вес каждой темы новости ±{{ RANKING_RULES.topicStep }},
            вес источника ±{{ RANKING_RULES.sourceStep }}; пределы ±{{ RANKING_RULES.weightLimit }}.
          </li>
          <li>
            Сама отмеченная новость: +{{ RANKING_RULES.likeBonus }} за «Интересно»,
            {{ RANKING_RULES.dislikePenalty }} за «Не интересно».
          </li>
          <li>
            Свежесть: до +{{ RANKING_RULES.freshnessMax }}, линейно убывает за
            {{ RANKING_RULES.freshnessHours }} ч.
          </li>
          <li>Начальные веса тем и источников — 0. Сброс возвращает их к нулю.</li>
          <li>Повторное нажатие той же отметки снимает её.</li>
        </ul>
      </details>

      <div>
        <p class="mb-1 font-medium text-slate-800">Интересы профиля</p>
        <p v-if="profile.interests.length" class="text-slate-600">
          {{ profile.interests.map(topicLabel).join(', ') }} — по +{{ RANKING_RULES.interestBoost }}
          каждой совпавшей новости.
        </p>
        <p v-else class="text-slate-500">Не выбраны.</p>
      </div>

      <div
        v-if="adaptation.isPristine"
        class="rounded-xl border border-dashed border-slate-300 p-4 text-center text-slate-500"
      >
        Сигналов пока нет — все веса на начальных значениях (0). Отметьте новость «Интересно» или
        «Не интересно», чтобы подборка начала подстраиваться.
      </div>

      <template v-else>
        <div
          v-for="group in [
            { title: 'Веса тем', rows: topicWeights, label: topicLabel },
            { title: 'Веса источников', rows: sourceWeights, label: (key: string) => key },
          ]"
          :key="group.title"
        >
          <p class="mb-1 font-medium text-slate-800">{{ group.title }}</p>
          <ul class="space-y-1">
            <li
              v-for="[key, entry] in group.rows"
              :key="key"
              class="grid grid-cols-[1fr_auto] items-center gap-2"
            >
              <div class="min-w-0">
                <div class="flex justify-between gap-2 text-xs">
                  <span class="truncate text-slate-700">{{ group.label(key) }}</span>
                  <span class="shrink-0 text-slate-400"
                    >👍 {{ entry.likes }} · 👎 {{ entry.dislikes }}</span
                  >
                </div>
                <div class="relative mt-0.5 h-1.5 rounded-full bg-slate-100">
                  <span class="absolute left-1/2 top-0 h-full w-px bg-slate-300" />
                  <span
                    class="absolute top-0 h-full rounded-full"
                    :class="entry.value >= 0 ? 'left-1/2 bg-emerald-500' : 'right-1/2 bg-rose-500'"
                    :style="barStyle(entry.value)"
                  />
                </div>
              </div>
              <span
                class="w-10 text-right font-mono text-xs font-medium"
                :class="entry.value >= 0 ? 'text-emerald-700' : 'text-rose-700'"
              >
                {{ formatValue(entry.value) }}
              </span>
            </li>
          </ul>
        </div>

        <div>
          <p class="mb-1 font-medium text-slate-800">
            Сигналы ({{ adaptation.signalList.length }})
          </p>
          <ul class="max-h-56 space-y-1 overflow-y-auto pr-1">
            <li
              v-for="signal in adaptation.signalList"
              :key="signal.itemId"
              class="flex items-start gap-2 rounded-lg border border-slate-200 p-2 text-xs"
            >
              <span aria-hidden="true">{{ signal.vote === 'like' ? '👍' : '👎' }}</span>
              <div class="min-w-0 flex-1">
                <p class="line-clamp-2 text-slate-800">
                  <span v-if="signal.isSample" class="font-semibold text-amber-700">[пример]</span>
                  {{ signal.title }}
                </p>
                <p class="text-slate-500">
                  {{ signal.source }} ·
                  {{
                    signal.topics.length
                      ? signal.topics.map(topicLabel).join(', ')
                      : 'тема не определена'
                  }}
                  · {{ formatRelativeTime(signal.at) }}
                </p>
              </div>
              <button
                type="button"
                class="text-slate-400 hover:text-rose-600"
                aria-label="Удалить сигнал"
                @click="removeSignal(signal.itemId, signal.title)"
              >
                ✕
              </button>
            </li>
          </ul>
        </div>
      </template>

      <p class="text-xs text-slate-400">
        Параметры хранятся в браузере (localStorage, ключ infoday:adaptation).
      </p>
    </div>
  </TileCard>
</template>
