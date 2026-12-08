import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { z } from 'zod';
import type { NewsItem } from '~/types/news';
import { hydrateAndPersist } from '~/utils/persist';
import { computeWeights, type Signal, type Vote } from '~/utils/ranking';
import { detectTopics } from '~/utils/topics';

const signalSchema = z.object({
  itemId: z.string(),
  title: z.string(),
  source: z.string(),
  topics: z.array(z.string()),
  vote: z.enum(['like', 'dislike']),
  at: z.string(),
  isSample: z.boolean(),
});

const adaptationSchema = z.object({ signals: z.record(signalSchema) });

export const useAdaptationStore = defineStore('adaptation', () => {
  /** Единственный источник правды: веса пересчитываются из сигналов. */
  const signals = ref<Record<string, Signal>>({});

  hydrateAndPersist(
    'adaptation',
    adaptationSchema,
    (saved) => {
      signals.value = saved.signals;
    },
    () => ({ signals: signals.value }),
  );

  const signalList = computed(() =>
    Object.values(signals.value).sort((a, b) => b.at.localeCompare(a.at)),
  );
  const weights = computed(() => computeWeights(signalList.value));
  const votes = computed<Record<string, Vote>>(() =>
    Object.fromEntries(signalList.value.map((signal) => [signal.itemId, signal.vote])),
  );
  const isPristine = computed(() => signalList.value.length === 0);

  /** Повторное нажатие той же отметки снимает её. Возвращает итоговую отметку. */
  function vote(item: NewsItem, value: Vote): Vote | null {
    if (signals.value[item.id]?.vote === value) {
      delete signals.value[item.id];
      return null;
    }
    signals.value[item.id] = {
      itemId: item.id,
      title: item.title,
      source: item.source,
      topics: detectTopics(item),
      vote: value,
      at: new Date().toISOString(),
      isSample: item.isSample,
    };
    return value;
  }

  function removeSignal(itemId: string) {
    delete signals.value[itemId];
  }

  function reset() {
    signals.value = {};
  }

  return { signals, signalList, weights, votes, isPristine, vote, removeSignal, reset };
});
