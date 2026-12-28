import { addDays, startOfWeek } from "./dates";
import { dayItem, indexLogs, percentage, type DayItem } from "./day-summary";
import type { DateString, HabitDayLog, TrackedHabit } from "./types";

export interface WeekRow {
  habitId: string;
  cells: (DayItem & { date: DateString })[];
  adherence: number | null;
}

export interface Week {
  days: DateString[];
  rows: WeekRow[];
  adherence: number | null;
}

export function buildWeek(
  habits: TrackedHabit[],
  logs: HabitDayLog[],
  date: DateString,
  today: DateString,
): Week {
  const monday = startOfWeek(date);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const index = indexLogs(logs);
  let met = 0;
  let due = 0;

  const rows = habits.flatMap((habit) => {
    const cells = days.map((day) => ({ date: day, ...dayItem(habit, index, day, today) }));
    if (cells.every((cell) => cell.status === "inactive")) return [];

    const count = (status: DayItem["status"]) => cells.filter((cell) => cell.status === status).length;
    let rowMet = count("done");
    let rowDue = rowMet + count("missed");
    if (habit.frequencyType === "X_PER_WEEK") {
      rowDue = monday > today ? 0 : (habit.frequencyTarget ?? 0);
      rowMet = Math.min(rowMet, rowDue);
    }
    met += rowMet;
    due += rowDue;
    return [{ habitId: habit.id, cells, adherence: percentage(rowMet, rowDue) }];
  });

  return { days, rows, adherence: percentage(met, due) };
}
