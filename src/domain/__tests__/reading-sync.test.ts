import { describe, expect, it } from "vitest";
import { planReadingSync, planSessionRemoval } from "@/domain/reading-sync";
import type { ReadingBook, ReadingHabit, ReadingSyncInput } from "@/domain/types";

const date = "2026-12-31";
const book = (overrides: Partial<ReadingBook> = {}): ReadingBook => ({
  id: "book",
  status: "READING",
  totalPages: 100,
  currentPage: 40,
  targetFinishDate: null,
  finishedAt: null,
  startedAt: "2026-12-01",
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
      book: { currentPage: 50, status: "READING", finishedAt: null, startedAt: "2026-12-01" },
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
      book: { currentPage: 30, status: "READING", finishedAt: null, startedAt: "2026-12-01" },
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
    expect(sync({ newPage: 100 }).book).toEqual({ currentPage: 100, status: "COMPLETED", finishedAt: date, startedAt: "2026-12-01" });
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

  it("progresso em livro não iniciado, pausado ou abandonado vira READING", () => {
    for (const status of ["WANT_TO_READ", "PAUSED", "ABANDONED"] as const) {
      expect(sync({ book: book({ status, startedAt: null }) }).book).toMatchObject({ status: "READING", startedAt: date });
    }
  });

  it("baixar a página de livro COMPLETED volta para READING e limpa finishedAt", () => {
    const finished = book({ status: "COMPLETED", currentPage: 100, finishedAt: "2026-01-10" });
    expect(sync({ book: finished, newPage: 90 }).book).toMatchObject({ status: "READING", finishedAt: null });
  });

  const remove = (overrides: Partial<Parameters<typeof planSessionRemoval>[0]> = {}) =>
    planSessionRemoval({
      book: book({ currentPage: 100, status: "COMPLETED", finishedAt: date }),
      session: { date, startPage: 80, pagesRead: 20 },
      habits: [habit()],
      logs: [{ habitId: "pages", date, value: 25 }],
      ...overrides,
    });

  it("remover sessão volta a página ao início dela, sem avançar após correção", () => {
    expect(remove().book).toMatchObject({ currentPage: 80, status: "READING", finishedAt: null });
    const corrected = remove({ book: book({ currentPage: 10 }), session: { date, startPage: 30, pagesRead: 5 } });
    expect(corrected.book).toMatchObject({ currentPage: 10, status: "READING" });
  });

  it("remover sessão subtrai as páginas do hábito quantitativo, sem ficar negativo", () => {
    expect(remove().habitLogs).toEqual([{ habitId: "pages", date, value: 5, completed: false }]);
    expect(remove({ logs: [{ habitId: "pages", date, value: 8 }] }).habitLogs[0]?.value).toBe(0);
  });

  it("remover sessão não mexe em BOOLEAN, arquivado, não vinculado ou sem log no dia", () => {
    expect(remove({ habits: [habit({ goalType: "BOOLEAN", targetValue: 1 })] }).habitLogs).toEqual([]);
    expect(remove({ habits: [habit({ isReadingLinked: false })] }).habitLogs).toEqual([]);
    expect(remove({ habits: [habit({ archivedOn: date })] }).habitLogs).toEqual([]);
    expect(remove({ logs: [] }).habitLogs).toEqual([]);
  });
});
