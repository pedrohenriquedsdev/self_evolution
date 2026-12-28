import { LevelLegend } from "@/components/level-legend";
import { levelClass } from "@/components/levels";
import { isoWeekday } from "@/domain/dates";
import type { CalendarDay } from "@/domain/month-calendar";
import { formatDate } from "@/lib/format";

/** One column per week, Monday on top. */
export function Heatmap({ days }: { days: CalendarDay[] }) {
  const blanks = days[0] ? isoWeekday(days[0].date) - 1 : 0;

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto pb-2">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-0.5">
          {Array.from({ length: blanks }, (_, i) => <span key={i} />)}
          {days.map((day) => {
            const label = `${formatDate(day.date, { day: "numeric", month: "short" })}: ${day.total === 0 ? "sem registro" : `${day.done} de ${day.total}`}`;
            return <span key={day.date} role="img" aria-label={label} title={label} className={`size-3 rounded-[3px] ${levelClass(day.level)}`} />;
          })}
        </div>
      </div>
      <LevelLegend />
    </div>
  );
}
