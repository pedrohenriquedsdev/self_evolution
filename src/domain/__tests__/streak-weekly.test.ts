import { describe, expect, it } from "vitest";
import { calculateHabitStats } from "@/domain/habit-stats";
import { done, habit } from "./helpers";

const rules = habit({ frequencyType: "X_PER_WEEK", frequencyTarget: 3 });
const week1 = ["2026-03-02", "2026-03-04", "2026-03-08"];
const week2 = ["2026-03-09", "2026-03-10", "2026-03-11"];
const stats = (dates: string[], today: string) => calculateHabitStats(rules, done(...dates), today);

describe("streak X_PER_WEEK", () => {
  it("semana de segunda a domingo", () => {
    expect(stats(week1, "2026-03-08").currentStreak).toBe(1);
  });

  it("soma = target conta; target - 1 quebra", () => {
    expect(stats([...week1, ...week2], "2026-03-16").currentStreak).toBe(2);
    expect(stats([...week1, ...week2.slice(1)], "2026-03-16")).toMatchObject({ currentStreak: 0, longestStreak: 1 });
  });

  it("semana atual abaixo da meta não quebra", () => {
    expect(stats([...week1, "2026-03-09"], "2026-03-12").currentStreak).toBe(1);
  });

  it("acima da meta conta uma semana só", () => {
    expect(stats([...week1, "2026-03-03", "2026-03-05"], "2026-03-08").currentStreak).toBe(1);
  });

  it("virada de ano com semana 52/53", () => {
    const year = habit({ frequencyType: "X_PER_WEEK", frequencyTarget: 1, createdOn: "2026-12-21" });
    const logs = done("2026-12-21", "2027-01-01", "2027-01-04");
    expect(calculateHabitStats(year, logs, "2027-01-04").currentStreak).toBe(3);
  });

  it("primeira semana parcial: conta se atingir, não quebra se não atingir", () => {
    const thursday = habit({ frequencyType: "X_PER_WEEK", frequencyTarget: 3, createdOn: "2026-03-05" });
    const met = done("2026-03-05", "2026-03-06", "2026-03-07");
    expect(calculateHabitStats(thursday, met, "2026-03-08").currentStreak).toBe(1);
    const unmet = calculateHabitStats(thursday, done("2026-03-05", ...week2), "2026-03-11");
    expect(unmet).toEqual({ currentStreak: 1, longestStreak: 1, completionRate: 100 });
  });

  it("frequencyTarget ausente ou fora de 1..7: erro", () => {
    for (const frequencyTarget of [null, 0, 8]) {
      const invalid = habit({ frequencyType: "X_PER_WEEK", frequencyTarget });
      expect(() => calculateHabitStats(invalid, [], "2026-03-06")).toThrow("frequencyTarget");
    }
  });
});
