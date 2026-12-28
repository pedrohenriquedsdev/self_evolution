import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { createBook } from "@/db/queries/books";
import { createHabit } from "@/db/queries/habits";
import { listLogs, setLogNote } from "@/db/queries/logs";
import { deleteLastSession, listSessions, recordProgress } from "@/db/queries/sessions";
import { toLocalDateString } from "@/lib/date";
import { bookInputSchema } from "@/lib/validation/book";
import { habitInputSchema } from "@/lib/validation/habit";
import { createTempDb } from "./temp-db";

const today = toLocalDateString(new Date());
const base = { category: "READING", icon: "book-open", color: "#000", frequencyType: "DAILY", isReadingLinked: true };

let db: Db;
let pages: string;
let read: string;
let bookId: string;

beforeEach(async () => {
  db = await createTempDb();
  pages = await createHabit(db, habitInputSchema.parse({ ...base, title: "Páginas", goalType: "QUANTITATIVE", targetValue: 20 }));
  read = await createHabit(db, habitInputSchema.parse({ ...base, title: "Ler", goalType: "BOOLEAN" }));
  bookId = await createBook(db, bookInputSchema.parse({
    title: "L", authors: [], genre: "x", format: "EBOOK", status: "READING", totalPages: 100,
  }), today);
});

const progress = (newPage: number) => recordProgress(db, { bookId, newPage, durationMinutes: null, notes: null }, today);
const logOf = async (habitId: string) => (await listLogs(db)).find((log) => log.habitId === habitId);

describe("leitura -> hábitos", () => {
  it("soma páginas no quantitativo, marca o booleano e preserva a nota", async () => {
    await setLogNote(db, { habitId: pages, date: today, note: "ônibus" }, today);
    await progress(15);
    expect(await logOf(pages)).toMatchObject({ value: 15, completed: false, note: "ônibus" });
    await progress(25);
    expect(await logOf(pages)).toMatchObject({ value: 25, completed: true, note: "ônibus" });
    expect(await logOf(read)).toMatchObject({ value: 1, completed: true });
  });

  it("excluir a sessão subtrai do quantitativo e mantém o booleano", async () => {
    await progress(15);
    await progress(25);
    await deleteLastSession(db, (await listSessions(db, bookId))[0]!.id);
    expect(await logOf(pages)).toMatchObject({ value: 15, completed: false });
    await deleteLastSession(db, (await listSessions(db, bookId))[0]!.id);
    expect(await logOf(pages)).toBeUndefined();
    expect(await logOf(read)).toMatchObject({ completed: true });
  });
});
