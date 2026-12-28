import { asc, eq } from "drizzle-orm";
import type { BookInput, BookUpdate, ReviewInput } from "@/lib/validation/book";
import type { Db } from "../client";
import { bookHighlights, books, readingSessions } from "../schema";
import { RuleError } from "./errors";

export type BookRecord = typeof books.$inferSelect;

export function listBooks(db: Db): Promise<BookRecord[]> {
  return db.select().from(books).orderBy(asc(books.title));
}

export async function getBook(db: Db, id: string): Promise<BookRecord | undefined> {
  const [book] = await db.select().from(books).where(eq(books.id, id));
  return book;
}

export async function createBook(db: Db, input: BookInput, today: string): Promise<string> {
  const id = crypto.randomUUID();
  // A book added as already read starts on its last page, with no sessions to invent.
  const finished = input.status === "COMPLETED";
  await db.insert(books).values({
    ...input,
    id,
    currentPage: finished ? input.totalPages : input.currentPage,
    finishedAt: finished ? (input.finishedAt ?? today) : input.finishedAt,
  });
  return id;
}

export async function updateBook(db: Db, id: string, input: BookUpdate, today: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(books).where(eq(books.id, id));
    if (!current) throw new RuleError("Livro não encontrado.");
    if (input.totalPages < current.currentPage) {
      throw new RuleError("O total de páginas não pode ser menor que a página atual.");
    }
    const finished = input.status === "COMPLETED";
    if (finished && current.currentPage < input.totalPages) {
      throw new RuleError("Para concluir, use Atualizar Página até a última página.");
    }
    await tx
      .update(books)
      .set({ ...input, finishedAt: finished ? (input.finishedAt ?? today) : input.finishedAt })
      .where(eq(books.id, id));
  });
}

export async function saveReview(db: Db, { bookId, rating, review }: ReviewInput): Promise<void> {
  await db.update(books).set({ rating, review }).where(eq(books.id, bookId));
}

export async function deleteBook(db: Db, id: string): Promise<void> {
  await db.transaction(async (tx) => {
    const [session] = await tx.select().from(readingSessions).where(eq(readingSessions.bookId, id)).limit(1);
    const [highlight] = await tx.select().from(bookHighlights).where(eq(bookHighlights.bookId, id)).limit(1);
    if (session || highlight) {
      throw new RuleError("Livro com sessões ou citações não pode ser excluído. Use o status ABANDONED.");
    }
    await tx.delete(books).where(eq(books.id, id));
  });
}
