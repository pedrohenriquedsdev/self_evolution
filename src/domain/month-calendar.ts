import { addDays, isoWeekday } from "./dates";
import { dayItem, indexLogs, intensityLevel, summarizeItems, type LogIndex } from "./day-summary";
import type { DateString, HabitDayLog, IntensityLevel, TrackedHabit } from "./types";

/** YYYY-MM */
export type MonthString = string;

export interface CalendarDay {
  date: DateString;
  done: number;
  total: number;
  level: IntensityLevel | null;
}

export function addMonths(month: MonthString, amount: number): MonthString {
  const [year = 0, number = 1] = month.split("-").map(Number);
  const months = year * 12 + (number - 1) + amount;
  return `${Math.floor(months / 12)}-${String((months % 12) + 1).padStart(2, "0")}`;
}

export function monthDays(month: MonthString): DateString[] {
  const days: DateString[] = [];
  for (let day = `${month}-01`; day.startsWith(month); day = addDays(day, 1)) days.push(day);
  return days;
}

export function calendarDay(
  habits: TrackedHabit[],
  index: LogIndex,
  date: DateString,
  today: DateString,
): CalendarDay {
  const { done, total } = summarizeItems(habits.map((habit) => dayItem(habit, index, date, today)));
  return { date, done, total, level: intensityLevel(done, total) };
}

export function buildMonth(
  habits: TrackedHabit[],
  logs: HabitDayLog[],
  month: MonthString,
  today: DateString,
): { leadingBlanks: number; days: CalendarDay[] } {
  const index = indexLogs(logs);
  return {
    leadingBlanks: isoWeekday(`${month}-01`) - 1,
    days: monthDays(month).map((date) => calendarDay(habits, index, date, today)),
  };
}
