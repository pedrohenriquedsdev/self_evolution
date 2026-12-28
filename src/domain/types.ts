import type { BOOK_STATUSES, FREQUENCY_TYPES, GOAL_TYPES } from "../lib/validation/enums";

/** Calendar date as YYYY-MM-DD, already resolved to the local time zone. */
export type DateString = string;

export type FrequencyType = (typeof FREQUENCY_TYPES)[number];
export type GoalType = (typeof GOAL_TYPES)[number];
export type BookStatus = (typeof BOOK_STATUSES)[number];

export interface HabitRules {
  goalType: GoalType;
  targetValue: number;
  frequencyType: FrequencyType;
  /** ISO weekdays: 1 = Monday ... 7 = Sunday. */
  frequencyDays: number[] | null;
  frequencyTarget: number | null;
  createdOn: DateString;
  archivedOn: DateString | null;
}

export interface DayLog {
  date: DateString;
  value: number;
}

export interface StreakResult {
  currentStreak: number;
  longestStreak: number;
}

export interface BookProgress {
  status: BookStatus;
  totalPages: number;
  currentPage: number;
  targetFinishDate: DateString | null;
  finishedAt: DateString | null;
}

export interface HabitStats extends StreakResult {
  /** Integer from 0 to 100. */
  completionRate: number;
}

export interface ReadingBook extends BookProgress {
  id: string;
  startedAt: DateString | null;
}

export type BookState = Pick<ReadingBook, "currentPage" | "status" | "finishedAt" | "startedAt">;

export interface ReadingHabit {
  id: string;
  goalType: GoalType;
  targetValue: number;
  isReadingLinked: boolean;
  archivedOn: DateString | null;
}

export interface HabitDayLog extends DayLog {
  habitId: string;
}

export interface ReadingSyncInput {
  book: ReadingBook;
  newPage: number;
  /** Local date of the reading. */
  date: DateString;
  habits: ReadingHabit[];
  logs: HabitDayLog[];
}

/** Writes to apply in one transaction. */
export interface ReadingSyncPlan {
  book: BookState | null;
  session: {
    bookId: string;
    date: DateString;
    startPage: number;
    endPage: number;
    pagesRead: number;
  } | null;
  habitLogs: (HabitDayLog & { completed: boolean })[];
}

export interface TrackedHabit extends HabitRules {
  id: string;
}

/** A scheduled day, or a week identified by its Monday, that already counts. */
export interface Period {
  date: DateString;
  met: boolean;
}

export type DayStatus = "done" | "extra" | "open" | "missed" | "optional" | "off" | "future" | "inactive";

export type IntensityLevel = 0 | 1 | 2 | 3;
