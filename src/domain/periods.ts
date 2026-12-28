import { addDays, daysBetween, isoWeekday, startOfWeek } from "./dates";
import type { DateString, DayLog, HabitRules, Period } from "./types";

/**
 * Outcome of each period (scheduled day or week) that already counts, oldest first. Neutral and still open periods are left out.
 */
export function evaluatePeriods(habit: HabitRules, logs: DayLog[], today: DateString): Period[] {
  // An archived habit is frozen: its last day is treated as "today".
  const end = habit.archivedOn && habit.archivedOn < today ? habit.archivedOn : today;
  const completed = completedDays(habit, logs, end);

  return habit.frequencyType === "X_PER_WEEK"
    ? weeklyPeriods(habit, completed, end)
    : dailyPeriods(habit, completed, end);
}

function completedDays(habit: HabitRules, logs: DayLog[], end: DateString): Set<DateString> {
  if (new Set(logs.map((log) => log.date)).size !== logs.length) {
    throw new Error("Duplicate log for the same day");
  }
  return new Set(
    logs
      .filter((log) => log.date >= habit.createdOn && log.date <= end && log.value >= habit.targetValue)
      .map((log) => log.date),
  );
}

function daysFrom(start: DateString, end: DateString, step: number): DateString[] {
  const count = Math.max(0, Math.floor(daysBetween(start, end) / step) + 1);
  return Array.from({ length: count }, (_, i) => addDays(start, i * step));
}

function scheduledWeekdays(habit: HabitRules): number[] {
  if (habit.frequencyType === "DAILY") return [1, 2, 3, 4, 5, 6, 7];
  if (!habit.frequencyDays?.length) {
    throw new Error("SPECIFIC_DAYS requires frequencyDays");
  }
  return habit.frequencyDays;
}

function dailyPeriods(habit: HabitRules, completed: Set<DateString>, end: DateString): Period[] {
  const scheduled = scheduledWeekdays(habit);
  return daysFrom(habit.createdOn, end, 1)
    .filter((day) => scheduled.includes(isoWeekday(day)))
    .filter((day) => day !== end || completed.has(day))
    .map((day) => ({ date: day, met: completed.has(day) }));
}

function weeklyPeriods(habit: HabitRules, completed: Set<DateString>, end: DateString): Period[] {
  const target = habit.frequencyTarget;
  if (target === null || target < 1 || target > 7) {
    throw new Error("X_PER_WEEK requires frequencyTarget between 1 and 7");
  }
  if (habit.createdOn > end) return [];

  const currentWeek = startOfWeek(end);
  return daysFrom(startOfWeek(habit.createdOn), currentWeek, 7).flatMap((week): Period[] => {
    const count = daysFrom(week, addDays(week, 6), 1).filter((day) => completed.has(day)).length;
    if (count >= target) return [{ date: week, met: true }];
    // The running week is still open, and a partial first week never counts against the habit.
    const forgiven = week === currentWeek || week < habit.createdOn;
    return forgiven ? [] : [{ date: week, met: false }];
  });
}
