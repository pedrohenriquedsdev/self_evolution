import { asc, sql } from "drizzle-orm";
import type { Backup } from "@/lib/validation/backup";
import type { Db } from "../client";
import { bookHighlights, books, habitLogs, habits, readingSessions } from "../schema";

/** Parents first, which is the order to insert in. */
export const BACKUP_TABLES = {
  habits,
  habit_logs: habitLogs,
  books,
  reading_sessions: readingSessions,
  book_highlights: bookHighlights,
} as const;

/** Insertion order matters: it tells which reading session is the latest. */
const byInsertion = asc(sql`rowid`);

export async function exportData(db: Db) {
  return db.transaction(async (tx) => ({
    version: 1 as const,
    exportedAt: new Date().toISOString(),
    habits: await tx.select().from(habits).orderBy(byInsertion),
    habitLogs: await tx.select().from(habitLogs).orderBy(byInsertion),
    books: await tx.select().from(books).orderBy(byInsertion),
    readingSessions: await tx.select().from(readingSessions).orderBy(byInsertion),
    bookHighlights: await tx.select().from(bookHighlights).orderBy(byInsertion),
  }));
}

/** Keeps each statement below SQLite's limit of bound parameters. */
function chunks<T>(rows: T[], size = 200): T[][] {
  return Array.from({ length: Math.ceil(rows.length / size) }, (_, i) => rows.slice(i * size, (i + 1) * size));
}

/** Replaces everything. Any failure rolls the whole import back. */
export async function importData(db: Db, data: Backup): Promise<void> {
  await db.transaction(async (tx) => {
    for (const table of Object.values(BACKUP_TABLES).reverse()) await tx.delete(table);
    for (const rows of chunks(data.habits)) await tx.insert(habits).values(rows);
    for (const rows of chunks(data.habitLogs)) await tx.insert(habitLogs).values(rows);
    for (const rows of chunks(data.books)) await tx.insert(books).values(rows);
    for (const rows of chunks(data.readingSessions)) await tx.insert(readingSessions).values(rows);
    for (const rows of chunks(data.bookHighlights)) await tx.insert(bookHighlights).values(rows);
  });
}

/** Consistent single-file copy of a local database. The target must not exist. */
export async function snapshotSqlite(db: Db, target: string): Promise<void> {
  await db.run(sql`VACUUM INTO ${target}`);
}
