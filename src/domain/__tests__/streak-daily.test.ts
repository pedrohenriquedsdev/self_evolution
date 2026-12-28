import { describe, expect, it } from "vitest";
import { calculateHabitStats } from "@/domain/habit-stats";
import { done, habit } from "./helpers";

const current = (dates: string[], today: string) => calculateHabitStats(habit(), done(...dates), today).currentStreak;

describe("streak DAILY", () => {
  it("sem logs: current 0, longest 0", () => {
    expect(calculateHabitStats(habit(), [], "2026-03-06")).toMatchObject({ currentStreak: 0, longestStreak: 0 });
  });

  it("só hoje concluído: current 1", () => {
    expect(current(["2026-03-06"], "2026-03-06")).toBe(1);
  });

  it("hoje aberto e ontem concluído: mantém o streak de ontem", () => {
    expect(current(["2026-03-05"], "2026-03-06")).toBe(1);
  });

  it("hoje aberto, ontem não concluído, anteontem concluído: current 0", () => {
    expect(current(["2026-03-04"], "2026-03-06")).toBe(0);
  });

  it("hoje aberto, ontem e anteontem concluídos: current 2", () => {
    expect(current(["2026-03-04", "2026-03-05"], "2026-03-06")).toBe(2);
  });

  it("value = target - 1 é incompleto; value = target é completo", () => {
    const rules = habit({ goalType: "QUANTITATIVE", targetValue: 20 });
    const stats = (value: number) => calculateHabitStats(rules, [{ date: "2026-03-06", value }], "2026-03-06");
    expect(stats(19).currentStreak).toBe(0);
    expect(stats(20).currentStreak).toBe(1);
  });

  it("hábito criado hoje sem log: current 0", () => {
    expect(calculateHabitStats(habit({ createdOn: "2026-03-06" }), [], "2026-03-06").currentStreak).toBe(0);
  });

  it("ignora logs com data futura ou anterior à criação", () => {
    const stats = calculateHabitStats(habit(), done("2026-03-01", "2026-03-07"), "2026-03-06");
    expect(stats).toMatchObject({ currentStreak: 0, longestStreak: 0 });
  });

  it("atravessa 31/12 -> 01/01 e 29/02", () => {
    const year = habit({ createdOn: "2026-12-31" });
    expect(calculateHabitStats(year, done("2026-12-31", "2027-01-01"), "2027-01-01").currentStreak).toBe(2);
    const leap = habit({ createdOn: "2028-02-28" });
    const logs = done("2028-02-28", "2028-02-29", "2028-03-01");
    expect(calculateHabitStats(leap, logs, "2028-03-01").currentStreak).toBe(3);
  });

  it("longest vem de sequência antiga maior que a atual, e empate", () => {
    const older = done("2026-03-02", "2026-03-03", "2026-03-04", "2026-03-06");
    expect(calculateHabitStats(habit(), older, "2026-03-06")).toMatchObject({ currentStreak: 1, longestStreak: 3 });
    const tie = done("2026-03-02", "2026-03-03", "2026-03-05", "2026-03-06");
    expect(calculateHabitStats(habit(), tie, "2026-03-06")).toMatchObject({ currentStreak: 2, longestStreak: 2 });
  });

  it("duas entradas no mesmo dia: erro", () => {
    expect(() => calculateHabitStats(habit(), done("2026-03-03", "2026-03-03"), "2026-03-06")).toThrow("Duplicate");
  });

  it("hábito arquivado: período congela em archivedOn", () => {
    const rules = habit({ archivedOn: "2026-03-04" });
    const stats = calculateHabitStats(rules, done("2026-03-02", "2026-03-03", "2026-03-05"), "2026-03-20");
    expect(stats).toEqual({ currentStreak: 2, longestStreak: 2, completionRate: 100 });
  });
});
