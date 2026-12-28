import { daysBetween } from "./dates";
import { indexLogs, percentage } from "./day-summary";
import { calendarDay, monthDays, type CalendarDay } from "./month-calendar";
import { evaluatePeriods } from "./periods";
import { calculateStreak } from "./streak";
import type { BookStatus, DateString, HabitDayLog, TrackedHabit } from "./types";

export interface YearInput {
  year: number;
  today: DateString;
  /** Pass a single habit to filter the heatmap, consistency and streak. */
  habits: TrackedHabit[];
  logs: HabitDayLog[];
  sessions: { date: DateString; pagesRead: number }[];
  books: { status: BookStatus; finishedAt: DateString | null }[];
}

export interface MonthStats {
  /** 1 to 12. */
  month: number;
  consistency: number | null;
  pages: number;
  booksFinished: number;
}

export interface StreakRecord {
  habitId: string;
  length: number;
  unit: "days" | "weeks";
}

export interface YearSummary {
  days: CalendarDay[];
  months: MonthStats[];
  records: {
    longestStreak: StreakRecord | null;
    bestMonth: number | null;
    booksRead: number;
    pagesRead: number;
    averagePagesPerDay: number;
  };
}

export function buildYear({ year, today, habits, logs, sessions, books }: YearInput): YearSummary {
  const inYear = (date: DateString) => date.startsWith(`${year}-`);
  const index = indexLogs(logs);
  const monthKeys = Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, "0")}`);

  const habitPeriods = habits.map((habit) => ({
    habit,
    periods: evaluatePeriods(habit, logs.filter((log) => log.habitId === habit.id), today).filter(
      (period) => inYear(period.date),
    ),
  }));
  const yearSessions = sessions.filter((session) => inYear(session.date));
  const finished = books.flatMap((book) =>
    book.status === "COMPLETED" && book.finishedAt && inYear(book.finishedAt) ? [book.finishedAt] : [],
  );

  const months = monthKeys.map((month, i) => {
    const periods = habitPeriods.flatMap((entry) =>
      entry.periods.filter((period) => period.date.startsWith(month)),
    );
    return {
      month: i + 1,
      consistency: percentage(periods.filter((period) => period.met).length, periods.length),
      pages: yearSessions
        .filter((session) => session.date.startsWith(month))
        .reduce((sum, session) => sum + session.pagesRead, 0),
      booksFinished: finished.filter((date) => date.startsWith(month)).length,
    };
  });

  const streaks: StreakRecord[] = habitPeriods
    .map(({ habit, periods }) => ({
      habitId: habit.id,
      length: calculateStreak(periods.map((period) => period.met)).longestStreak,
      unit: habit.frequencyType === "X_PER_WEEK" ? ("weeks" as const) : ("days" as const),
    }))
    .filter((streak) => streak.length > 0)
    // Day streaks and week streaks are not comparable, so days come first.
    .sort((a, b) => a.unit.localeCompare(b.unit) || b.length - a.length);

  const best = months
    .filter((month) => month.consistency !== null)
    .sort((a, b) => (b.consistency ?? 0) - (a.consistency ?? 0))[0];

  const pagesRead = yearSessions.reduce((sum, session) => sum + session.pagesRead, 0);
  // The average runs from the first session of the year until today (or until December 31).
  const firstDay = yearSessions.map((session) => session.date).sort()[0];
  const lastDay = today < `${year}-12-31` ? today : `${year}-12-31`;
  const readingDays = firstDay ? Math.max(1, daysBetween(firstDay, lastDay) + 1) : 1;

  return {
    days: monthKeys.flatMap(monthDays).map((date) => calendarDay(habits, index, date, today)),
    months,
    records: {
      longestStreak: streaks[0] ?? null,
      bestMonth: best?.month ?? null,
      booksRead: finished.length,
      pagesRead,
      averagePagesPerDay: Math.round((pagesRead / readingDays) * 10) / 10,
    },
  };
}
