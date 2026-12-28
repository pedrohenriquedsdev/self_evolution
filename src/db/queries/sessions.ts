import { and, desc, eq, sql } from "drizzle-orm";
import { planReadingSync, planSessionRemoval } from "@/domain/reading-sync";
import type { ProgressInput } from "@/lib/validation/reading-session";
import type { Db } from "../client";
import { toTrackedHabit } from "../mappers";
import { books, habitLogs, habits, readingSessions } from "../schema";
import { RuleError } from "./errors";

/** Insertion order: several sessions can share a date. */
const newestFirst = desc(sql`rowid`);

type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];

/** Habits and their logs of one day, as the sync rules expect them. */
async function habitsOn(tx: Tx, date: string) {
  const records = await tx.select().from(habits);
  return {
    habits: records.map((habit) => ({ ...toTrackedHabit(habit), isReadingLinked: habit.isReadingLinked })),
    logs: await tx.select().from(habitLogs).where(eq(habitLogs.date, date)),
  };
}

/** Upsert that keeps the note. A log left with neither value nor note is removed. */
async function writeHabitLogs(tx: Tx, logs: { habitId: string; date: string; value: number; completed: boolean }[]) {
  for (const { habitId, date, value, completed } of logs) {
    const sameDay = and(eq(habitLogs.habitId, habitId), eq(habitLogs.date, date));
    const [current] = await tx.select().from(habitLogs).where(sameDay);
    if (value === 0 && !current?.note) {
      await tx.delete(habitLogs).where(sameDay);
      continue;
    }
    await tx
      .insert(habitLogs)
      .values({ habitId, date, value, completed })
      .onConflictDoUpdate({ target: [habitLogs.habitId, habitLogs.date], set: { value, completed } });
  }
}

export function listReadingSessions(db: Db) {
  return db.select().from(readingSessions);
}

export function listSessions(db: Db, bookId: string) {
  return db.select().from(readingSessions).where(eq(readingSessions.bookId, bookId)).orderBy(newestFirst);
}

export async function recordProgress(db: Db, input: ProgressInput, today: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [book] = await tx.select().from(books).where(eq(books.id, input.bookId));
    if (!book) throw new RuleError("Livro não encontrado.");
    if (input.newPage > book.totalPages) throw new RuleError(`O livro tem ${book.totalPages} páginas.`);

    const plan = planReadingSync({ book, newPage: input.newPage, date: today, ...(await habitsOn(tx, today)) });
    await writeHabitLogs(tx, plan.habitLogs);
    if (plan.book) await tx.update(books).set(plan.book).where(eq(books.id, book.id));
    if (plan.session) {
      await tx.insert(readingSessions).values({
        ...plan.session,
        durationMinutes: input.durationMinutes,
        notes: input.notes,
      });
    }
  });
}

export async function deleteLastSession(db: Db, sessionId: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [session] = await tx.select().from(readingSessions).where(eq(readingSessions.id, sessionId));
    if (!session) throw new RuleError("Sessão não encontrada.");
    const [last] = await tx
      .select()
      .from(readingSessions)
      .where(eq(readingSessions.bookId, session.bookId))
      .orderBy(newestFirst)
      .limit(1);
    if (last?.id !== session.id) throw new RuleError("Só a última sessão do livro pode ser excluída.");

    const [book] = await tx.select().from(books).where(eq(books.id, session.bookId));
    if (!book) throw new RuleError("Livro não encontrado.");
    await tx.delete(readingSessions).where(eq(readingSessions.id, session.id));
    const plan = planSessionRemoval({ book, session, ...(await habitsOn(tx, session.date)) });
    await tx.update(books).set(plan.book).where(eq(books.id, book.id));
    await writeHabitLogs(tx, plan.habitLogs);
  });
}
