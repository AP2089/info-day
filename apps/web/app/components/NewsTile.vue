<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useAdaptationStore } from '~/stores/adaptation';
import { formatRelativeTime } from '~/utils/date';
import { pluralRu } from '~/utils/plural';
import { RANKING_RULES, type RankedNews, type Vote } from '~/utils/ranking';
import { topicLabel } from '~/utils/topics';

const PAGE = 12;

const adaptation = useAdaptationStore();
const { data, error, refresh, ranked, isLoading } = useNewsFeed();
const reason = useRankingReason();
const { show } = useToast();

const visibleCount = ref(PAGE);
const visible = computed(() => ranked.value.slice(0, visibleCount.value));

// Сдвиг позиций считается относительно предыдущего порядка, поэтому нужен watch.
const deltas = ref<Record<string, number>>({});
const movedCount = computed(() => Object.values(deltas.value).filter(Boolean).length);
watch(
  () => ranked.value.map((item) => item.id),
  (ids, previous) => {
    if (!previous?.length || !reason.value) {
      deltas.value = {};
      return;
    }
    const before = new Map(previous.map((id, index) => [id, index]));
    deltas.value = Object.fromEntries(
      ids.map((id, index) => [id, before.has(id) ? before.get(id)! - index : 0]),
    );
  },
);

const feedStatus = computed(() => data.value?.status ?? null);
const showsSamples = computed(
  () => feedStatus.value === 'unavailable' || feedStatus.value === 'sample',
);
const failedFeedsText = computed(() =>
  (data.value?.feeds ?? [])
    .filter((feed) => !feed.ok)
    .map((feed) => `${new URL(feed.url).hostname} — ${feed.error}`)
    .join('; '),
);

function describeChange(item: RankedNews, value: Vote | null): string {
  if (!value) return `отметка снята с «${item.title}»`;
  const sign = value === 'like' ? '+' : '−';
  const topics = item.topics.length
    ? `темы ${item.topics.map(topicLabel).join(', ')} ${sign}${RANKING_RULES.topicStep}; `
    : '';
  const label = value === 'like' ? '«Интересно»' : '«Не интересно»';
  return `${label}: ${topics}источник «${item.source}» ${sign}${RANKING_RULES.sourceStep}`;
}

function onVote(item: RankedNews, value: Vote) {
  const result = adaptation.vote(item, value);
  const text = describeChange(item, result);
  reason.value = text;
  show(`Веса обновлены — ${text}`, result === 'dislike' ? 'info' : 'success');
}

async function reload() {
  reason.value = null;
  await refresh();
  if (error.value) show('Не удалось загрузить новости', 'error');
  else show('Новости обновлены', 'info');
}
</script>

<template>
  <TileCard
    title="Новости"
    icon="📰"
    :subtitle="
      data
        ? `Обновлено ${formatRelativeTime(data.fetchedAt)} · ${ranked.length} ${pluralRu(ranked.length, ['новость', 'новости', 'новостей'])}`
        : 'Подборка по вашим интересам и отметкам'
    "
  >
    <template #actions>
      <button
        type="button"
        class="rounded-lg border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        :disabled="isLoading"
        @click="reload"
      >
        {{ isLoading ? 'Загрузка…' : 'Обновить' }}
      </button>
    </template>

    <div
      v-if="isLoading && !data"
      class="space-y-3"
      aria-busy="true"
      aria-label="Загрузка новостей"
    >
      <div v-for="n in 4" :key="n" class="animate-pulse rounded-xl border border-slate-200 p-4">
        <div class="mb-2 h-3 w-1/3 rounded bg-slate-200" />
        <div class="mb-2 h-4 w-full rounded bg-slate-200" />
        <div class="h-4 w-2/3 rounded bg-slate-200" />
      </div>
    </div>

    <div
      v-else-if="error && !data"
      class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
      role="alert"
    >
      <p class="font-semibold">Источник новостей недоступен</p>
      <p class="mt-1">
        Не удалось связаться с сервером InfoDay API. Проверьте, что API запущен, и попробуйте ещё
        раз.
      </p>
      <button
        type="button"
        class="mt-3 rounded-lg bg-rose-600 px-3 py-1.5 text-white hover:bg-rose-700"
        @click="reload"
      >
        Повторить
      </button>
    </div>

    <template v-else-if="data">
      <div
        v-if="showsSamples"
        class="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900"
        role="alert"
      >
        <p class="font-semibold">
          {{ feedStatus === 'sample' ? 'Режим примеров' : 'Источник новостей недоступен' }}
        </p>
        <p class="mt-1">{{ data.message }}</p>
        <p v-if="failedFeedsText" class="mt-1 text-xs">Ошибки: {{ failedFeedsText }}</p>
      </div>
      <p
        v-else-if="feedStatus === 'partial'"
        class="mb-3 rounded-lg bg-sky-50 p-2 text-xs text-sky-900"
      >
        {{ data.message }} Подборка собрана из доступных источников.
      </p>

      <div
        v-if="reason"
        class="mb-3 flex items-start justify-between gap-2 rounded-lg bg-teal-50 p-2 text-xs text-teal-900"
        aria-live="polite"
      >
        <p>
          <span class="font-semibold">Порядок пересчитан:</span> {{ reason }}.
          {{
            movedCount
              ? `Сменили позицию: ${movedCount} ${pluralRu(movedCount, ['новость', 'новости', 'новостей'])}.`
              : 'Порядок не изменился.'
          }}
        </p>
        <button
          type="button"
          class="shrink-0 text-teal-700 hover:underline"
          aria-label="Скрыть"
          @click="reason = null"
        >
          ✕
        </button>
      </div>

      <div
        v-if="!ranked.length"
        class="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500"
      >
        Источник ответил, но новостей сейчас нет. Попробуйте обновить позже.
      </div>

      <div v-else class="space-y-3">
        <NewsCard
          v-for="(item, index) in visible"
          :key="item.id"
          :item="item"
          :position="index + 1"
          :delta="deltas[item.id] ?? 0"
          :vote="adaptation.votes[item.id]"
          @vote="onVote(item, $event)"
        />
        <button
          v-if="visibleCount < ranked.length"
          type="button"
          class="w-full rounded-lg border border-slate-300 py-2 text-sm text-slate-700 hover:bg-slate-50"
          @click="visibleCount += PAGE"
        >
          Показать ещё ({{ ranked.length - visibleCount }})
        </button>
      </div>
    </template>
  </TileCard>
</template>
