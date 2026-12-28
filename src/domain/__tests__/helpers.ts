import type { DayLog, HabitRules } from "@/domain/types";

export const habit = (overrides: Partial<HabitRules> = {}): HabitRules => ({
  goalType: "BOOLEAN",
  targetValue: 1,
  frequencyType: "DAILY",
  frequencyDays: null,
  frequencyTarget: null,
  createdOn: "2026-03-02",
  archivedOn: null,
  ...overrides,
});

export const done = (...dates: string[]): DayLog[] => dates.map((date) => ({ date, value: 1 }));
