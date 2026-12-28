import { describe, expect, it } from "vitest";
import { addMonths, buildMonth, monthDays } from "@/domain/month-calendar";
import { logs, tracked } from "./helpers";

describe("month calendar", () => {
  it("lista todos os dias do mês, inclusive fevereiro bissexto", () => {
    expect(monthDays("2028-02")).toHaveLength(29);
    expect(monthDays("2026-12").at(-1)).toBe("2026-12-31");
  });

  it("navega entre meses cruzando o ano", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
  });

  it("informa as células vazias antes do dia 1 (semana começa na segunda)", () => {
    expect(buildMonth([], [], "2026-03", "2026-03-10").leadingBlanks).toBe(6);
  });

  it("calcula o nível por dia; futuro e sem hábitos ficam sem nível", () => {
    const month = buildMonth([tracked("a")], logs("a", "2026-03-02"), "2026-03", "2026-03-03");
    expect(month.days.slice(0, 4).map((day) => day.level)).toEqual([null, 3, 0, null]);
  });
});
