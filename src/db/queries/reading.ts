import type { Db } from "../client";
import { books, readingSessions } from "../schema";

export function listBooks(db: Db) {
  return db.select().from(books);
}

export function listReadingSessions(db: Db) {
  return db.select().from(readingSessions);
}
