/** Что последним изменило порядок подборки — показывается над лентой новостей. */
export function useRankingReason() {
  return useState<string | null>('ranking-reason', () => null);
}
