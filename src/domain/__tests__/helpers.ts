import type { DayLog, HabitDayLog, HabitRules, TrackedHabit } from "@/domain/types";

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

export const tracked = (id: string, overrides: Partial<HabitRules> = {}): TrackedHabit => ({ id, ...habit(overrides) });

export const logs = (habitId: string, ...dates: string[]): HabitDayLog[] =>
  dates.map((date) => ({ habitId, date, value: 1 }));
