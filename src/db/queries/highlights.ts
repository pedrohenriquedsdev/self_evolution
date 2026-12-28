import { desc, eq, sql } from "drizzle-orm";
import type { HighlightInput } from "@/lib/validation/highlight";
import type { Db } from "../client";
import { bookHighlights } from "../schema";

export type HighlightRecord = typeof bookHighlights.$inferSelect;

export function listHighlights(db: Db, bookId: string): Promise<HighlightRecord[]> {
  return db.select().from(bookHighlights).where(eq(bookHighlights.bookId, bookId)).orderBy(desc(sql`rowid`));
}

export async function createHighlight(db: Db, input: HighlightInput): Promise<void> {
  await db.insert(bookHighlights).values(input);
}

export async function updateHighlight(db: Db, id: string, input: HighlightInput): Promise<void> {
  await db.update(bookHighlights).set(input).where(eq(bookHighlights.id, id));
}

export async function deleteHighlight(db: Db, id: string): Promise<void> {
  await db.delete(bookHighlights).where(eq(bookHighlights.id, id));
}
