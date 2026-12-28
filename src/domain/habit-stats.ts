import { calculateCompletionRate } from "./completion-rate";
import { evaluatePeriods } from "./periods";
import { calculateStreak } from "./streak";
import type { DateString, DayLog, HabitRules, HabitStats } from "./types";

/** `logs` are the logs of this habit only, at most one per day. */
export function calculateHabitStats(habit: HabitRules, logs: DayLog[], today: DateString): HabitStats {
  const periods = evaluatePeriods(habit, logs, today).map((period) => period.met);
  return { ...calculateStreak(periods), completionRate: calculateCompletionRate(periods) };
}
