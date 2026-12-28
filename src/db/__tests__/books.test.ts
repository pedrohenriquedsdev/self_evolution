import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { createBook, deleteBook, getBook, saveReview, updateBook } from "@/db/queries/books";
import { createHighlight, deleteHighlight, listHighlights, updateHighlight } from "@/db/queries/highlights";
import { deleteLastSession, listSessions, recordProgress } from "@/db/queries/sessions";
import { bookInputSchema, bookUpdateSchema } from "@/lib/validation/book";
import { createTempDb } from "./temp-db";

const today = "2026-03-06";
const input = { title: "Livro", authors: ["A"], genre: "Romance", format: "PHYSICAL", status: "WANT_TO_READ", totalPages: 100 } as const;

let db: Db;
let bookId: string;

beforeEach(async () => {
  db = await createTempDb();
  bookId = await createBook(db, bookInputSchema.parse(input), today);
});

const book = async () => (await getBook(db, bookId))!;
const progress = (newPage: number) => recordProgress(db, { bookId, newPage, durationMinutes: 15, notes: null }, today);

describe("books", () => {
  it("livro criado como COMPLETED já nasce na última página", async () => {
    const id = await createBook(db, bookInputSchema.parse({ ...input, status: "COMPLETED" }), today);
    expect(await getBook(db, id)).toMatchObject({ currentPage: 100, finishedAt: today });
  });

  it("edição não conclui livro antes do fim nem encolhe abaixo da página atual", async () => {
    await progress(50);
    const update = (change: object) => updateBook(db, bookId, bookUpdateSchema.parse({ ...input, status: "READING", ...change }), today);
    await expect(update({ status: "COMPLETED" })).rejects.toThrow("Atualizar Página");
    await expect(update({ totalPages: 40 })).rejects.toThrow("página atual");
    await update({ title: "Novo" });
    expect(await book()).toMatchObject({ title: "Novo", currentPage: 50 });
  });

  it("só exclui livro sem sessões e sem citações", async () => {
    await createHighlight(db, { bookId, quote: "q", tags: [], pageNumber: null, chapter: null, personalThought: null });
    await expect(deleteBook(db, bookId)).rejects.toThrow("ABANDONED");
    const [highlight] = await listHighlights(db, bookId);
    await deleteHighlight(db, highlight!.id);
    await deleteBook(db, bookId);
    expect(await getBook(db, bookId)).toBeUndefined();
  });

  it("salva resenha e edita citação", async () => {
    await saveReview(db, { bookId, rating: 4, review: "**bom**" });
    expect(await book()).toMatchObject({ rating: 4, review: "**bom**" });
    const fields = { bookId, quote: "q", tags: [], pageNumber: null, chapter: null, personalThought: null };
    await createHighlight(db, fields);
    const [highlight] = await listHighlights(db, bookId);
    await updateHighlight(db, highlight!.id, { ...fields, quote: "nova" });
    expect((await listHighlights(db, bookId))[0]?.quote).toBe("nova");
  });
});

describe("reading sessions", () => {
  it("cria sessão, avança o livro e não duplica", async () => {
    await progress(30);
    await progress(30);
    expect(await listSessions(db, bookId)).toMatchObject([{ startPage: 0, endPage: 30, pagesRead: 30, date: today, durationMinutes: 15 }]);
    expect(await book()).toMatchObject({ currentPage: 30, status: "READING", startedAt: today });
  });

  it("rejeita página além do livro", async () => {
    await expect(progress(101)).rejects.toThrow("100 páginas");
  });

  it("exclui apenas a última sessão e volta a página", async () => {
    await progress(30);
    await progress(100);
    const [last, first] = await listSessions(db, bookId);
    await expect(deleteLastSession(db, first!.id)).rejects.toThrow("última");
    await deleteLastSession(db, last!.id);
    expect(await book()).toMatchObject({ currentPage: 30, status: "READING", finishedAt: null });
  });
});
