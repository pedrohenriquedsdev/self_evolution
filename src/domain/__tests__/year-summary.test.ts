import { describe, expect, it } from "vitest";
import { buildYear, type YearInput } from "@/domain/year-summary";
import { logs, tracked } from "./helpers";

const year = (overrides: Partial<YearInput> = {}) =>
  buildYear({ year: 2026, today: "2026-03-05", habits: [], logs: [], sessions: [], books: [], ...overrides });

describe("year summary", () => {
  it("heatmap tem um item por dia", () => {
    expect(year().days).toHaveLength(365);
    expect(year({ year: 2028 }).days).toHaveLength(366);
  });

  it("consistência mensal usa a mesma regra do completionRate", () => {
    const summary = year({ habits: [tracked("a")], logs: logs("a", "2026-03-02") });
    expect(summary.months[2]?.consistency).toBe(33);
    expect(summary.months[0]?.consistency).toBeNull();
  });

  it("X_PER_WEEK conta semanas, não dias", () => {
    const habit = tracked("a", { frequencyType: "X_PER_WEEK", frequencyTarget: 3 });
    const summary = year({ habits: [habit], logs: logs("a", "2026-03-02"), today: "2026-03-10" });
    expect(summary.months[2]?.consistency).toBe(0);
  });

  it("soma páginas e livros concluídos do ano", () => {
    const summary = year({
      sessions: [
        { date: "2025-12-31", pagesRead: 99 },
        { date: "2026-03-01", pagesRead: 10 },
        { date: "2026-03-02", pagesRead: 15 },
      ],
      books: [
        { status: "COMPLETED", finishedAt: "2026-03-02" },
        { status: "COMPLETED", finishedAt: "2025-03-02" },
        { status: "READING", finishedAt: null },
      ],
    });
    expect(summary.months[2]).toMatchObject({ pages: 25, booksFinished: 1 });
    expect(summary.records).toMatchObject({ pagesRead: 25, booksRead: 1, averagePagesPerDay: 5 });
  });

  it("recordes: maior streak (dias têm prioridade sobre semanas) e melhor mês", () => {
    const habits = [tracked("a"), tracked("w", { frequencyType: "X_PER_WEEK", frequencyTarget: 1 })];
    const summary = year({ habits, logs: logs("a", "2026-03-02", "2026-03-03") });
    expect(summary.records.longestStreak).toEqual({ habitId: "a", length: 2, unit: "days" });
    expect(summary.records.bestMonth).toBe(3);
  });

  it("sem dados: recordes vazios", () => {
    expect(year().records).toEqual({
      longestStreak: null, bestMonth: null, booksRead: 0, pagesRead: 0, averagePagesPerDay: 0,
    });
  });
});
