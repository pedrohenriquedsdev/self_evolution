import { describe, expect, it } from "vitest";
import { buildWeek } from "@/domain/week-matrix";
import { logs, tracked } from "./helpers";

describe("week matrix", () => {
  it("vai de segunda a domingo", () => {
    const week = buildWeek([], [], "2026-03-08", "2026-03-08");
    expect([week.days[0], week.days[6]]).toEqual(["2026-03-02", "2026-03-08"]);
    expect(week.adherence).toBeNull();
  });

  it("aderência ignora hoje em aberto e dias futuros", () => {
    const week = buildWeek([tracked("a")], logs("a", "2026-03-02"), "2026-03-04", "2026-03-04");
    expect(week.rows[0]?.adherence).toBe(50);
  });

  it("X_PER_WEEK: feitos sobre a meta, limitado a 100%", () => {
    const habit = tracked("a", { frequencyType: "X_PER_WEEK", frequencyTarget: 2 });
    const adherence = (...dates: string[]) =>
      buildWeek([habit], logs("a", ...dates), "2026-03-02", "2026-03-08").rows[0]?.adherence;
    expect(adherence("2026-03-02")).toBe(50);
    expect(adherence("2026-03-02", "2026-03-03", "2026-03-04")).toBe(100);
  });

  it("aderência global soma numeradores e denominadores", () => {
    const habits = [tracked("a"), tracked("b", { frequencyType: "SPECIFIC_DAYS", frequencyDays: [1] })];
    const week = buildWeek(habits, logs("b", "2026-03-02"), "2026-03-02", "2026-03-04");
    expect(week.adherence).toBe(33);
  });

  it("omite hábitos que não existiam na semana e semanas futuras não têm aderência", () => {
    expect(buildWeek([tracked("a")], [], "2026-02-23", "2026-03-04").rows).toEqual([]);
    const weekly = tracked("a", { frequencyType: "X_PER_WEEK", frequencyTarget: 2 });
    expect(buildWeek([weekly], [], "2026-03-09", "2026-03-04").adherence).toBeNull();
  });
});
