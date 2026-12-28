import type { HabitView } from "@/components/habits/types";
import { addDays } from "@/domain/dates";
import { dayItem, indexLogs } from "@/domain/day-summary";
import type { HabitDayLog } from "@/domain/types";

export const STRIP_DAYS = 14;

/** The last two weeks of one habit, oldest first: the chain you don't want to break. */
export function StreakStrip({ habit, logs, today }: { habit: HabitView; logs: HabitDayLog[]; today: string }) {
  const index = indexLogs(logs);
  const days = Array.from({ length: STRIP_DAYS }, (_, i) =>
    dayItem(habit, index, addDays(today, i - STRIP_DAYS + 1), today).status);
  const done = days.filter((status) => status === "done" || status === "extra").length;

  return (
    <div role="img" aria-label={`${done} feitos nos últimos ${STRIP_DAYS} dias`} className="flex h-4 items-end gap-1">
      {days.map((status, i) => {
        const base = "w-2 rounded-full sm:w-2.5";
        if (status === "done" || status === "extra") {
          return <span key={i} className={`${base} h-4`} style={{ backgroundColor: habit.color, opacity: status === "extra" ? 0.5 : 1 }} />;
        }
        if (status === "open") return <span key={i} className={`${base} h-4 border-2`} style={{ borderColor: habit.color }} />;
        if (status === "off") return <span key={i} className={`${base} h-1 bg-input`} />;
        if (status === "inactive") return <span key={i} className={base} />;
        return <span key={i} className={`${base} h-2 bg-input`} />;
      })}
    </div>
  );
}
