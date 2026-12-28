import type { DateString } from "./types";

// Calendar arithmetic is done in UTC, so the local time zone and DST never shift a day.

const MS_PER_DAY = 86_400_000;

const format = (timestamp: number): DateString => new Date(timestamp).toISOString().slice(0, 10);

function parse(date: DateString): number {
  const timestamp = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN;
  // The round trip rejects days that overflow, such as 2026-02-29.
  if (Number.isNaN(timestamp) || format(timestamp) !== date) {
    throw new Error(`Invalid date: ${date}`);
  }
  return timestamp;
}

export function addDays(date: DateString, days: number): DateString {
  return format(parse(date) + days * MS_PER_DAY);
}

/** `to` minus `from`, in calendar days. */
export function daysBetween(from: DateString, to: DateString): number {
  return (parse(to) - parse(from)) / MS_PER_DAY;
}

/** 1 = Monday ... 7 = Sunday. */
export function isoWeekday(date: DateString): number {
  return new Date(parse(date)).getUTCDay() || 7;
}

/** Monday of the week that contains `date`. */
export function startOfWeek(date: DateString): DateString {
  return addDays(date, 1 - isoWeekday(date));
}

export function assertDate(date: DateString): void {
  parse(date);
}
