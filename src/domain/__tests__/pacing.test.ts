import { describe, expect, it } from "vitest";
import { calculateDailyPageTarget } from "@/domain/pacing";
import type { BookProgress } from "@/domain/types";

const today = "2026-03-02";
const book = (overrides: Partial<BookProgress> = {}): BookProgress => ({
  status: "READING",
  totalPages: 100,
  currentPage: 90,
  targetFinishDate: "2026-03-04",
  finishedAt: null,
  ...overrides,
});
const target = (overrides: Partial<BookProgress> = {}) => calculateDailyPageTarget(book(overrides), today);

describe("pacing", () => {
  it("status diferente de READING ou sem data alvo: sem indicador", () => {
    expect(target({ status: "PAUSED" })).toBeNull();
    expect(target({ targetFinishDate: null })).toBeNull();
  });

  it("contagem inclusiva: alvo = hoje dá 1 dia, amanhã dá 2", () => {
    expect(target({ targetFinishDate: today })).toBe(10);
    expect(target({ targetFinishDate: "2026-03-03" })).toBe(5);
  });

  it("alvo no passado: 1 dia restante", () => {
    expect(target({ targetFinishDate: "2026-02-01" })).toBe(10);
  });

  it("remainingPages 0: dailyTarget 0", () => {
    expect(target({ currentPage: 100 })).toBe(0);
  });

  it("ceil: 9/3 = 3, 10/3 = 4, 1/365 = 1", () => {
    expect(target({ currentPage: 91 })).toBe(3);
    expect(target({ currentPage: 90 })).toBe(4);
    expect(target({ currentPage: 99, targetFinishDate: "2027-03-01" })).toBe(1);
  });

  it("data inválida: erro", () => {
    expect(() => target({ targetFinishDate: "2026-02-30" })).toThrow("Invalid date");
  });
});
