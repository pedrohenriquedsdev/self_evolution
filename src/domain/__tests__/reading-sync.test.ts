import { describe, expect, it } from "vitest";
import { planReadingSync } from "@/domain/reading-sync";
import type { ReadingBook, ReadingHabit, ReadingSyncInput } from "@/domain/types";

const date = "2026-12-31";
const book = (overrides: Partial<ReadingBook> = {}): ReadingBook => ({
  id: "book",
  status: "READING",
  totalPages: 100,
  currentPage: 40,
  targetFinishDate: null,
  finishedAt: null,
  ...overrides,
});
const habit = (overrides: Partial<ReadingHabit> = {}): ReadingHabit => ({
  id: "pages",
  goalType: "QUANTITATIVE",
  targetValue: 20,
  isReadingLinked: true,
  archivedOn: null,
  ...overrides,
});
const sync = (overrides: Partial<ReadingSyncInput> = {}) =>
  planReadingSync({ book: book(), newPage: 50, date, habits: [habit()], logs: [], ...overrides });

describe("reading sync", () => {
  it("delta > 0 gera sessão e atualiza hábito", () => {
    expect(sync()).toEqual({
      book: { currentPage: 50, status: "READING", finishedAt: null },
      session: { bookId: "book", date, startPage: 40, endPage: 50, pagesRead: 10 },
      habitLogs: [{ habitId: "pages", date, value: 10, completed: false }],
    });
  });

  it("delta 0 não faz nada", () => {
    expect(sync({ newPage: 40 })).toEqual({ book: null, session: null, habitLogs: [] });
  });

  it("primeira atualização: delta = newPage", () => {
    expect(sync({ book: book({ currentPage: 0 }) }).session?.pagesRead).toBe(50);
  });

  it("página menor: corrige o livro sem sessão nem log", () => {
    expect(sync({ newPage: 30 })).toEqual({
      book: { currentPage: 30, status: "READING", finishedAt: null },
      session: null,
      habitLogs: [],
    });
  });

  it("BOOLEAN: value 1, sem somar", () => {
    const plan = sync({
      habits: [habit({ goalType: "BOOLEAN", targetValue: 1 })],
      logs: [{ habitId: "pages", date, value: 1 }],
    });
    expect(plan.habitLogs).toEqual([{ habitId: "pages", date, value: 1, completed: true }]);
  });

  it("QUANTITATIVE: soma ao valor do dia (15 + 10, target 20)", () => {
    const plan = sync({ logs: [{ habitId: "pages", date, value: 15 }] });
    expect(plan.habitLogs).toEqual([{ habitId: "pages", date, value: 25, completed: true }]);
  });

  it("um log por hábito, ignorando outros dias e outros hábitos", () => {
    const plan = sync({
      habits: [habit(), habit({ id: "other" })],
      logs: [
        { habitId: "pages", date: "2026-12-30", value: 15 },
        { habitId: "other", date, value: 3 },
      ],
    });
    expect(plan.habitLogs.map((log) => [log.habitId, log.value])).toEqual([["pages", 10], ["other", 13]]);
  });

  it("ignora hábito não vinculado ou arquivado", () => {
    const habits = [habit({ isReadingLinked: false }), habit({ archivedOn: "2026-01-01" })];
    expect(sync({ habits }).habitLogs).toEqual([]);
  });

  it("newPage = totalPages: COMPLETED com finishedAt", () => {
    expect(sync({ newPage: 100 }).book).toEqual({ currentPage: 100, status: "COMPLETED", finishedAt: date });
  });

  it("livro já COMPLETED: não sobrescreve finishedAt", () => {
    const finished = book({ status: "COMPLETED", currentPage: 90, finishedAt: "2026-01-10" });
    expect(sync({ book: finished, newPage: 100 }).book?.finishedAt).toBe("2026-01-10");
  });

  it("página fora do livro ou data inválida: erro", () => {
    for (const newPage of [101, -1, 50.5]) {
      expect(() => sync({ newPage })).toThrow("Invalid page");
    }
    expect(() => sync({ date: "2026-12-32" })).toThrow("Invalid date");
  });

  it("sessão e atualização de página não somam duas vezes", () => {
    const first = sync();
    const second = sync({ book: book({ ...first.book }), logs: first.habitLogs });
    expect(second).toEqual({ book: null, session: null, habitLogs: [] });
  });
});
