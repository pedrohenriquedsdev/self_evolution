import { describe, expect, it } from "vitest";
import { addDays, daysBetween, isoWeekday, startOfWeek } from "@/domain/dates";

describe("dates", () => {
  it("addDays: virada de mês e de ano", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("addDays: 28/02 para 29/02 em ano bissexto", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
  });

  it("addDays: dias negativos", () => {
    expect(addDays("2027-01-01", -1)).toBe("2026-12-31");
  });

  it("startOfWeek: retorna a segunda-feira (domingo pertence à semana anterior)", () => {
    expect(startOfWeek("2026-03-02")).toBe("2026-03-02");
    expect(startOfWeek("2026-03-08")).toBe("2026-03-02");
  });

  it("startOfWeek: semana que cruza o ano", () => {
    expect(startOfWeek("2027-01-03")).toBe("2026-12-28");
  });

  it("isoWeekday: 1 = segunda, 7 = domingo", () => {
    expect(isoWeekday("2026-03-02")).toBe(1);
    expect(isoWeekday("2026-03-08")).toBe(7);
  });

  it("daysBetween: mesmo dia, futuro e passado", () => {
    expect(daysBetween("2026-03-02", "2026-03-02")).toBe(0);
    expect(daysBetween("2026-12-31", "2027-01-02")).toBe(2);
    expect(daysBetween("2026-03-02", "2026-03-01")).toBe(-1);
  });

  it("rejeita datas inexistentes ou mal formatadas", () => {
    expect(() => addDays("2026-02-29", 1)).toThrow("Invalid date");
    expect(() => daysBetween("2026-03-02", "02/03/2026")).toThrow("Invalid date");
  });
});
