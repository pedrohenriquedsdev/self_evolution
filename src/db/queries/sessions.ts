import { desc, eq, sql } from "drizzle-orm";
import { planReadingSync, planSessionRemoval } from "@/domain/reading-sync";
import type { ProgressInput } from "@/lib/validation/reading-session";
import type { Db } from "../client";
import { books, readingSessions } from "../schema";
import { RuleError } from "./errors";

/** Insertion order: several sessions can share a date. */
const newestFirst = desc(sql`rowid`);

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

    // Habits are not passed yet: the reading -> habit trigger belongs to Sprint 5.
    const plan = planReadingSync({ book, newPage: input.newPage, date: today, habits: [], logs: [] });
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
    await tx.update(books).set(planSessionRemoval(book, session)).where(eq(books.id, book.id));
  });
}
