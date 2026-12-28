import { describe, expect, it } from "vitest";
import { calculateHabitStats } from "@/domain/habit-stats";
import type { HabitRules } from "@/domain/types";
import { done, habit } from "./helpers";

const rate = (rules: HabitRules, dates: string[], today: string) =>
  calculateHabitStats(rules, done(...dates), today).completionRate;

describe("completionRate", () => {
  it("sem elegíveis: 0, nunca NaN", () => {
    expect(rate(habit({ createdOn: "2026-03-06" }), [], "2026-03-06")).toBe(0);
    expect(rate(habit({ createdOn: "2026-04-01" }), [], "2026-03-06")).toBe(0);
  });

  it("dias antes de createdOn ficam fora", () => {
    expect(rate(habit({ createdOn: "2026-03-05" }), ["2026-03-04", "2026-03-05"], "2026-03-05")).toBe(100);
  });

  it("datas futuras ficam fora", () => {
    expect(rate(habit(), ["2026-03-02", "2026-03-09"], "2026-03-02")).toBe(100);
  });

  it("hoje em aberto fica fora do denominador", () => {
    expect(rate(habit(), ["2026-03-02"], "2026-03-03")).toBe(100);
  });

  it("SPECIFIC_DAYS: denominador são os dias agendados", () => {
    const rules = habit({ frequencyType: "SPECIFIC_DAYS", frequencyDays: [1, 3] });
    expect(rate(rules, ["2026-03-02"], "2026-03-05")).toBe(50);
  });

  it("X_PER_WEEK: denominador são as semanas elegíveis", () => {
    const rules = habit({ frequencyType: "X_PER_WEEK", frequencyTarget: 1 });
    expect(rate(rules, ["2026-03-02"], "2026-03-16")).toBe(50);
  });

  it("arredonda para inteiro", () => {
    expect(rate(habit(), ["2026-03-02"], "2026-03-05")).toBe(33);
    expect(rate(habit(), ["2026-03-02", "2026-03-03"], "2026-03-05")).toBe(67);
  });

  it("hábito arquivado: período congela em archivedOn", () => {
    expect(rate(habit({ archivedOn: "2026-03-03" }), ["2026-03-02", "2026-03-03"], "2026-03-30")).toBe(100);
  });
});
