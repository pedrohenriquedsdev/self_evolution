import type { StreakResult } from "./types";

export function calculateStreak(periods: boolean[]): StreakResult {
  let currentStreak = 0;
  let longestStreak = 0;
  for (const met of periods) {
    currentStreak = met ? currentStreak + 1 : 0;
    longestStreak = Math.max(longestStreak, currentStreak);
  }
  return { currentStreak, longestStreak };
}
