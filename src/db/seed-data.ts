import { subDays } from "date-fns";
import { toLocalDateString } from "../lib/date";
import type { Db } from "./client";
import { bookHighlights, books, habitLogs, habits, readingSessions } from "./schema";

const HISTORY_DAYS = 90;
/** Days ago on which the finished book was completed and the current one started. */
const BOOK_SWITCH = 40;

/** Deterministic pseudo-noise, so every seed run has the same shape. */
const noise = (day: number, salt: number) => (day * 37 + salt * 17) % 100;

/** Splits `total` pages over the given days (oldest first) into consecutive sessions. */
function buildSessions(bookId: string, dates: string[], total: number) {
  // Uneven weights, so some days fall short of the reading habit target.
  const weights = dates.map((_, i) => 5 + (noise(i, 4) % 16));
  const weightSum = weights.reduce((sum, w) => sum + w, 0);
  let cumulative = 0;
  let page = 0;
  return dates.map((date, i) => {
    cumulative += weights[i] ?? 0;
    const endPage = Math.round((total * cumulative) / weightSum);
    const session = { bookId, date, startPage: page, endPage, pagesRead: endPage - page };
    page = endPage;
    return session;
  });
}

export async function seed(db: Db, now: Date = new Date()): Promise<void> {
  const dateAgo = (days: number) => toLocalDateString(subDays(now, days));
  const createdAt = subDays(now, HISTORY_DAYS);

  await db.transaction(async (tx) => {
    const existing = [
      ...(await tx.select({ id: habits.id }).from(habits).limit(1)),
      ...(await tx.select({ id: books.id }).from(books).limit(1)),
    ];
    if (existing.length > 0) {
      throw new Error("Database is not empty; seed aborted.");
    }

    const ids = {
      reading: crypto.randomUUID(),
      workout: crypto.randomUUID(),
      meditation: crypto.randomUUID(),
      finished: crypto.randomUUID(),
      current: crypto.randomUUID(),
      wishlist: crypto.randomUUID(),
    };

    await tx.insert(habits).values([
      {
        id: ids.reading, title: "Ler 10 páginas", category: "READING", icon: "book-open", color: "#6366f1",
        goalType: "QUANTITATIVE", targetValue: 10, unit: "páginas", frequencyType: "DAILY",
        isReadingLinked: true, createdAt,
      },
      {
        id: ids.workout, title: "Treinar", category: "HEALTH", icon: "dumbbell", color: "#22c55e",
        goalType: "BOOLEAN", frequencyType: "SPECIFIC_DAYS", frequencyDays: [1, 2, 3, 4, 5], createdAt,
      },
      {
        id: ids.meditation, title: "Meditar", category: "MINDSET", icon: "brain", color: "#f59e0b",
        goalType: "BOOLEAN", frequencyType: "X_PER_WEEK", frequencyTarget: 3, createdAt,
      },
    ]);

    // Today (day 0) is left open on purpose.
    const pastDays = Array.from({ length: HISTORY_DAYS }, (_, i) => HISTORY_DAYS - i);
    const readingDays = pastDays.filter((day) => noise(day, 1) < 85);
    const finishedDays = readingDays.filter((day) => day >= BOOK_SWITCH).map(dateAgo);
    const currentDays = readingDays.filter((day) => day < BOOK_SWITCH).map(dateAgo);

    await tx.insert(books).values([
      {
        id: ids.finished, title: "Grande Sertão: Veredas", authors: ["João Guimarães Rosa"], genre: "Romance",
        format: "PHYSICAL", status: "COMPLETED", totalPages: 624, currentPage: 624,
        startedAt: finishedDays[0], finishedAt: finishedDays.at(-1), rating: 5,
      },
      {
        id: ids.current, title: "Hábitos Atômicos", authors: ["James Clear"], genre: "Desenvolvimento pessoal",
        format: "EBOOK", status: "READING", totalPages: 320, currentPage: 250,
        startedAt: currentDays[0], targetFinishDate: toLocalDateString(subDays(now, -20)),
      },
      {
        id: ids.wishlist, title: "O Programador Pragmático", authors: ["Andrew Hunt", "David Thomas"],
        genre: "Tecnologia", format: "PHYSICAL", status: "WANT_TO_READ", totalPages: 352,
      },
    ]);

    const sessions = [
      ...buildSessions(ids.finished, finishedDays, 624),
      ...buildSessions(ids.current, currentDays, 250),
    ];
    await tx.insert(readingSessions).values(sessions);

    const booleanLogs = (habitId: string, salt: number, rate: number) =>
      pastDays
        .filter((day) => noise(day, salt) < rate)
        .map((day) => ({ habitId, date: dateAgo(day), value: 1, completed: true }));

    const weekday = (date: string) => new Date(`${date}T12:00:00`).getDay();

    await tx.insert(habitLogs).values([
      ...sessions.map((s) => ({
        habitId: ids.reading, date: s.date, value: s.pagesRead, completed: s.pagesRead >= 10,
      })),
      ...booleanLogs(ids.workout, 2, 80).filter((log) => ![0, 6].includes(weekday(log.date))),
      ...booleanLogs(ids.meditation, 3, 55),
    ]);

    await tx.insert(bookHighlights).values([
      {
        bookId: ids.current, pageNumber: 27, quote: "Você não sobe ao nível das suas metas. Você cai ao nível dos seus sistemas.",
        personalThought: "Sistema importa mais que meta.", tags: ["sistemas"],
      },
      {
        bookId: ids.finished, quote: "O diabo na rua, no meio do redemoinho.",
        tags: ["refrão"],
      },
    ]);
  });
}
