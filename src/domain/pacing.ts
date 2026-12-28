import { daysBetween } from "./dates";
import type { BookProgress, DateString } from "./types";

/** Pages per day needed to meet the target date, or null when there is no indicator to show. */
export function calculateDailyPageTarget(book: BookProgress, today: DateString): number | null {
  if (book.status !== "READING" || book.targetFinishDate === null) return null;

  // Both today and the target date are reading days.
  const remainingDays = Math.max(1, daysBetween(today, book.targetFinishDate) + 1);
  const remainingPages = Math.max(0, book.totalPages - book.currentPage);
  return Math.ceil(remainingPages / remainingDays);
}
