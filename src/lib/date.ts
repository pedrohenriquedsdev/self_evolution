import { format, subDays } from "date-fns";

/** Calendar date (YYYY-MM-DD) of an instant in the local time zone. */
export function toLocalDateString(instant: Date): string {
  return format(instant, "yyyy-MM-dd");
}

/** Today in the local time zone. Application code reads the calendar date only through here. */
export function todayLocal(): string {
  return toLocalDateString(new Date());
}

/** Local calendar date `days` days before today. */
export function daysAgoLocal(days: number): string {
  return toLocalDateString(subDays(new Date(), days));
}
