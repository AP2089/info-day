<script setup lang="ts">
import { formatRelativeTime } from '~/utils/date';
import { explainRank, type RankedNews, type Vote } from '~/utils/ranking';
import { topicLabel } from '~/utils/topics';

defineProps<{
  item: RankedNews;
  position: number;
  delta: number;
  vote: Vote | undefined;
}>();

const emit = defineEmits<{ vote: [value: Vote] }>();

const formatValue = (value: number) => (value > 0 ? `+${value}` : String(value));
</script>

<template>
  <article
    class="rounded-xl border p-3 transition sm:p-4"
    :class="[
      item.isSample ? 'border-dashed border-amber-300 bg-amber-50/40' : 'border-slate-200',
      vote === 'dislike' ? 'opacity-60' : '',
    ]"
  >
    <div class="flex gap-3">
      <div class="flex w-8 shrink-0 flex-col items-center">
        <span class="text-sm font-semibold text-slate-400">#{{ position }}</span>
        <span
          v-if="delta"
          class="text-xs font-medium"
          :class="delta > 0 ? 'text-emerald-600' : 'text-rose-600'"
          :title="delta > 0 ? 'Поднялась после пересчёта' : 'Опустилась после пересчёта'"
        >
          {{ delta > 0 ? `▲${delta}` : `▼${-delta}` }}
        </span>
      </div>

      <div class="min-w-0 flex-1">
        <div class="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span
            v-if="item.isSample"
            class="rounded bg-amber-200 px-1.5 py-0.5 font-semibold text-amber-900"
          >
            Пример — не реальная новость
          </span>
          <span class="font-medium text-slate-700">{{ item.source }}</span>
          <span>·</span>
          <time :datetime="item.publishedAt ?? undefined">
            {{ formatRelativeTime(item.publishedAt) }}
          </time>
        </div>

        <a
          v-if="!item.isSample"
          :href="item.link"
          target="_blank"
          rel="noopener noreferrer"
          class="font-medium text-slate-900 hover:text-teal-700 hover:underline"
        >
          {{ item.title }}
        </a>
        <p v-else class="font-medium text-slate-900">{{ item.title }}</p>

        <p v-if="item.summary" class="mt-1 line-clamp-2 text-sm text-slate-600">
          {{ item.summary }}
        </p>

        <div v-if="item.topics.length" class="mt-2 flex flex-wrap gap-1">
          <span
            v-for="topic in item.topics"
            :key="topic"
            class="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
          >
            {{ topicLabel(topic) }}
          </span>
        </div>

        <details class="group mt-2 text-sm">
          <summary class="cursor-pointer list-none text-teal-700 hover:underline">
            <span class="group-open:hidden">▸</span
            ><span class="hidden group-open:inline">▾</span> Почему здесь: {{ explainRank(item) }}
          </summary>
          <ul class="mt-2 space-y-1 rounded-lg bg-slate-50 p-2 text-xs">
            <li
              v-for="factor in item.factors"
              :key="factor.label"
              class="flex justify-between gap-2"
            >
              <span class="text-slate-600">{{ factor.label }}</span>
              <span
                class="font-mono font-medium"
                :class="factor.value >= 0 ? 'text-emerald-700' : 'text-rose-700'"
              >
                {{ formatValue(factor.value) }}
              </span>
            </li>
            <li v-if="!item.factors.length" class="text-slate-500">Факторов нет — нулевой вес</li>
            <li class="flex justify-between gap-2 border-t border-slate-200 pt-1 font-medium">
              <span>Итоговый вес</span>
              <span class="font-mono">{{ item.score }}</span>
            </li>
          </ul>
        </details>

        <div class="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            class="rounded-lg border px-3 py-1 text-sm transition"
            :class="
              vote === 'like'
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-slate-300 text-slate-700 hover:border-emerald-500'
            "
            :aria-pressed="vote === 'like'"
            @click="emit('vote', 'like')"
          >
            👍 Интересно
          </button>
          <button
            type="button"
            class="rounded-lg border px-3 py-1 text-sm transition"
            :class="
              vote === 'dislike'
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-slate-300 text-slate-700 hover:border-rose-500'
            "
            :aria-pressed="vote === 'dislike'"
            @click="emit('vote', 'dislike')"
          >
            👎 Не интересно
          </button>
        </div>
      </div>
    </div>
  </article>
</template>
