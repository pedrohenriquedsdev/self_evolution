import { isoWeekday } from "./dates";
import type { DateString, DayStatus, HabitDayLog, IntensityLevel, TrackedHabit } from "./types";

export interface DayItem {
  habitId: string;
  value: number;
  status: DayStatus;
}

export interface DaySummary {
  items: DayItem[];
  done: number;
  total: number;
  /** Null when nothing was due. */
  percent: number | null;
}

export type LogIndex = ReadonlyMap<string, number>;

const key = (habitId: string, date: DateString) => `${habitId}|${date}`;

export function indexLogs(logs: HabitDayLog[]): LogIndex {
  return new Map(logs.map((log) => [key(log.habitId, log.date), log.value]));
}

export function percentage(done: number, total: number): number | null {
  return total === 0 ? null : Math.round((done / total) * 100);
}

export function dayItem(habit: TrackedHabit, index: LogIndex, date: DateString, today: DateString): DayItem {
  const value = index.get(key(habit.id, date)) ?? 0;
  return { habitId: habit.id, value, status: dayStatus(habit, value, date, today) };
}

function dayStatus(habit: TrackedHabit, value: number, date: DateString, today: DateString): DayStatus {
  const met = value >= habit.targetValue;
  const archived =
    habit.archivedOn !== null && (date > habit.archivedOn || (date === habit.archivedOn && !met));
  if (date < habit.createdOn || archived) return "inactive";
  if (date > today) return "future";

  const unscheduled =
    habit.frequencyType === "SPECIFIC_DAYS" && !habit.frequencyDays?.includes(isoWeekday(date));
  if (met) return unscheduled ? "extra" : "done";
  if (unscheduled) return "off";
  if (habit.frequencyType === "X_PER_WEEK") return "optional";
  return date === today ? "open" : "missed";
}

export function summarizeItems(items: DayItem[]): DaySummary {
  const done = items.filter((item) => item.status === "done").length;
  const total = done + items.filter((item) => item.status === "open" || item.status === "missed").length;
  return { items, done, total, percent: percentage(done, total) };
}

export function summarizeDay(
  habits: TrackedHabit[],
  logs: HabitDayLog[],
  date: DateString,
  today: DateString,
): DaySummary {
  const index = indexLogs(logs);
  return summarizeItems(habits.map((habit) => dayItem(habit, index, date, today)));
}

/** 0 = nothing done, 1 = under 50%, 2 = under 100%, 3 = all done. */
export function intensityLevel(done: number, total: number): IntensityLevel | null {
  if (total === 0) return null;
  if (done === 0) return 0;
  if (done === total) return 3;
  return done * 2 < total ? 1 : 2;
}
