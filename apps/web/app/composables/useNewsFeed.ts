import { computed } from 'vue';
import { useAdaptationStore } from '~/stores/adaptation';
import { useProfileStore } from '~/stores/profile';
import type { NewsResponse } from '~/types/news';
import { rankNews } from '~/utils/ranking';

export function useNewsFeed() {
  const config = useRuntimeConfig();
  const profile = useProfileStore();
  const adaptation = useAdaptationStore();

  const { data, status, error, refresh } = useFetch<NewsResponse>('/news', {
    key: 'news',
    baseURL: config.public.apiBase,
    query: { limit: 40 },
    server: false,
  });

  const ranked = computed(() =>
    rankNews(data.value?.items ?? [], {
      interests: profile.interests,
      weights: adaptation.weights,
      votes: adaptation.votes,
    }),
  );

  const isLoading = computed(() => status.value === 'pending' || status.value === 'idle');

  return { data, status, error, refresh, ranked, isLoading };
}
