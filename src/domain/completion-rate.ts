/** Share of met periods, as an integer percentage. */
export function calculateCompletionRate(periods: boolean[]): number {
  if (periods.length === 0) return 0;
  return Math.round((periods.filter(Boolean).length / periods.length) * 100);
}
