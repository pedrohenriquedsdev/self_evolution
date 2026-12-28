import { assertDate } from "./dates";
import type { BookState, ReadingBook, ReadingSyncInput, ReadingSyncPlan } from "./types";

/**
 * Single entry point for reading progress. Registering a session and updating the current page
 * both go through here, with `newPage` as the source of truth, so pages are never counted twice.
 */
export function planReadingSync({ book, newPage, date, habits, logs }: ReadingSyncInput): ReadingSyncPlan {
  assertDate(date);
  if (!Number.isInteger(newPage) || newPage < 0 || newPage > book.totalPages) {
    throw new Error(`Invalid page: ${newPage}`);
  }

  const delta = newPage - book.currentPage;
  if (delta === 0) return { book: null, session: null, habitLogs: [] };

  // A lower page is a correction: it moves the bookmark without undoing any history.
  if (delta < 0) return { book: moveBackTo(book, newPage), session: null, habitLogs: [] };

  const finished = newPage === book.totalPages;
  return {
    book: {
      currentPage: newPage,
      status: finished ? "COMPLETED" : "READING",
      finishedAt: finished ? (book.finishedAt ?? date) : null,
      startedAt: book.startedAt ?? date,
    },
    session: { bookId: book.id, date, startPage: book.currentPage, endPage: newPage, pagesRead: delta },
    habitLogs: habits
      .filter((habit) => habit.isReadingLinked && habit.archivedOn === null)
      .map((habit) => {
        const previous = logs.find((log) => log.habitId === habit.id && log.date === date)?.value ?? 0;
        const value = habit.goalType === "BOOLEAN" ? 1 : previous + delta;
        return { habitId: habit.id, date, value, completed: value >= habit.targetValue };
      }),
  };
}

/** A finished book that is no longer on its last page goes back to being read. */
function moveBackTo(book: ReadingBook, page: number): BookState {
  const reopened = book.status === "COMPLETED" && page < book.totalPages;
  return {
    currentPage: page,
    status: reopened ? "READING" : book.status,
    finishedAt: reopened ? null : book.finishedAt,
    startedAt: book.startedAt,
  };
}

/** State of the book after removing its latest session. It never moves the bookmark forward. */
export function planSessionRemoval(book: ReadingBook, session: { startPage: number }): BookState {
  return moveBackTo(book, Math.min(book.currentPage, session.startPage));
}
