import { describe, expect, it } from "vitest";
import { calculateHabitStats } from "@/domain/habit-stats";
import { done, habit } from "./helpers";

const weekdays = habit({ frequencyType: "SPECIFIC_DAYS", frequencyDays: [1, 2, 3, 4, 5] });
const stats = (dates: string[], today: string) => calculateHabitStats(weekdays, done(...dates), today);

describe("streak SPECIFIC_DAYS", () => {
  it("Seg-Sex: sexta e segunda concluídas dão streak 2", () => {
    expect(stats(["2026-03-06", "2026-03-09"], "2026-03-09").currentStreak).toBe(2);
  });

  it("hoje não agendado sem log não quebra", () => {
    expect(stats(["2026-03-06"], "2026-03-08").currentStreak).toBe(1);
  });

  it("dia agendado perdido quebra", () => {
    expect(stats(["2026-03-05", "2026-03-09"], "2026-03-09").currentStreak).toBe(1);
  });

  it("hoje agendado em aberto mantém o último agendado anterior", () => {
    expect(stats(["2026-03-06"], "2026-03-09").currentStreak).toBe(1);
  });

  it("log em dia não agendado é neutro", () => {
    expect(stats(["2026-03-06", "2026-03-07"], "2026-03-07")).toMatchObject({ currentStreak: 1, longestStreak: 1 });
  });

  it("frequencyDays vazio: erro", () => {
    const rules = habit({ frequencyType: "SPECIFIC_DAYS", frequencyDays: [] });
    expect(() => calculateHabitStats(rules, [], "2026-03-06")).toThrow("frequencyDays");
  });
});
