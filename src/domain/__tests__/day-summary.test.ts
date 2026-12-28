import { describe, expect, it } from "vitest";
import { intensityLevel, summarizeDay } from "@/domain/day-summary";
import { logs, tracked } from "./helpers";

const today = "2026-03-06";
const status = (habit = tracked("a"), date = today, done: string[] = []) =>
  summarizeDay([habit], logs("a", ...done), date, today).items[0]?.status;

describe("day summary", () => {
  it("classifica concluído, em aberto, perdido e futuro", () => {
    expect(status(tracked("a"), today, [today])).toBe("done");
    expect(status()).toBe("open");
    expect(status(tracked("a"), "2026-03-05")).toBe("missed");
    expect(status(tracked("a"), "2026-03-07")).toBe("future");
  });

  it("antes da criação e após arquivar é inativo; no dia do arquivamento só conta se feito", () => {
    expect(status(tracked("a"), "2026-03-01")).toBe("inactive");
    const archived = tracked("a", { archivedOn: "2026-03-04" });
    expect(status(archived, "2026-03-05")).toBe("inactive");
    expect(status(archived, "2026-03-04")).toBe("inactive");
    expect(status(archived, "2026-03-04", ["2026-03-04"])).toBe("done");
  });

  it("SPECIFIC_DAYS fora da agenda: off, ou extra se feito", () => {
    const monday = tracked("a", { frequencyType: "SPECIFIC_DAYS", frequencyDays: [1] });
    expect(status(monday)).toBe("off");
    expect(status(monday, today, [today])).toBe("extra");
  });

  it("X_PER_WEEK só entra no percentual quando feito", () => {
    const weekly = tracked("w", { frequencyType: "X_PER_WEEK", frequencyTarget: 3 });
    const habits = [tracked("a"), weekly];
    expect(summarizeDay(habits, [], today, today)).toMatchObject({ done: 0, total: 1, percent: 0 });
    expect(summarizeDay(habits, logs("w", today), today, today)).toMatchObject({ done: 1, total: 2, percent: 50 });
  });

  it("sem hábitos previstos: percent null", () => {
    expect(summarizeDay([], [], today, today).percent).toBeNull();
  });

  it("intensidade: 0%, <50%, <100%, 100%", () => {
    expect(intensityLevel(0, 0)).toBeNull();
    expect(intensityLevel(0, 4)).toBe(0);
    expect(intensityLevel(1, 4)).toBe(1);
    expect(intensityLevel(2, 4)).toBe(2);
    expect(intensityLevel(199, 200)).toBe(2);
    expect(intensityLevel(4, 4)).toBe(3);
  });
});
