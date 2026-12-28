"use client";

import { Check, Circle, Minus, X } from "lucide-react";
import Link from "next/link";
import { HabitIcon } from "@/components/habits/habit-icon";
import type { HabitView } from "@/components/habits/types";
import type { DayItem } from "@/domain/day-summary";
import type { HabitDayLog } from "@/domain/types";
import { buildWeek } from "@/domain/week-matrix";
import { useHabitValues } from "@/hooks/use-habit-values";
import { formatDate } from "@/lib/format";

const STATUS = {
  done: { label: "feito", Icon: Check, className: "bg-emerald-600 text-white" },
  extra: { label: "feito fora da agenda", Icon: Check, className: "bg-emerald-200" },
  missed: { label: "perdido", Icon: X, className: "text-muted-foreground" },
  open: { label: "em aberto", Icon: Circle, className: "" },
  optional: { label: "opcional", Icon: Circle, className: "text-muted-foreground" },
  off: { label: "folga", Icon: Minus, className: "text-muted-foreground" },
  future: { label: "futuro", Icon: null, className: "" },
  inactive: { label: "sem hábito", Icon: null, className: "" },
} as const;

const percent = (value: number | null) => (value === null ? "—" : `${value}%`);

interface Props {
  date: string;
  today: string;
  habits: HabitView[];
  logs: HabitDayLog[];
}

export function WeekTable({ date, today, habits, logs: saved }: Props) {
  const { logs, setValue, error } = useHabitValues(saved);
  const week = buildWeek(habits, logs, date, today);

  const cell = (habit: HabitView, item: DayItem & { date: string }) => {
    const { label, Icon, className } = STATUS[item.status];
    const style = `flex size-8 items-center justify-center rounded-md border ${className}`;
    const name = `${habit.title}, ${formatDate(item.date, { day: "numeric", month: "short" })}: ${label}`;
    const icon = Icon && <Icon aria-hidden className="size-4" />;
    if (habit.archivedOn || item.status === "future" || item.status === "inactive") {
      return <span role="img" aria-label={name} className={style}>{icon}</span>;
    }
    // Quantities are typed in the day editor, so one click never overwrites them.
    if (habit.goalType === "QUANTITATIVE") {
      return (
        <Link aria-label={name} className={style} href={`/month?month=${item.date.slice(0, 7)}&day=${item.date}`}>
          {icon}
        </Link>
      );
    }
    const next = item.value >= habit.targetValue ? 0 : habit.targetValue;
    return (
      <button type="button" aria-label={name} className={`${style} cursor-pointer`}
        onClick={() => setValue({ habitId: habit.id, date: item.date, value: next })}>
        {icon}
      </button>
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-sm">Aderência da semana: <strong>{percent(week.adherence)}</strong></p>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {week.rows.length === 0 ? (
        <p className="text-muted-foreground">Nenhum hábito existia nesta semana.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left font-medium">Hábito</th>
                {week.days.map((day) => (
                  <th key={day} className={`p-1 font-medium capitalize ${day === today ? "underline" : ""}`}>
                    {formatDate(day, { weekday: "short" })}
                    <span className="block text-xs text-muted-foreground">{day.slice(8)}</span>
                  </th>
                ))}
                <th className="font-medium">Aderência</th>
              </tr>
            </thead>
            <tbody>
              {week.rows.map((row) => {
                const habit = habits.find((candidate) => candidate.id === row.habitId);
                if (!habit) return null;
                return (
                  <tr key={row.habitId} className="border-t">
                    <th scope="row" className="py-2 text-left font-normal">
                      <span className="flex items-center gap-2">
                        <HabitIcon name={habit.icon} color={habit.color} />
                        {habit.title}
                      </span>
                    </th>
                    {row.cells.map((item) => (
                      <td key={item.date} className="p-1">
                        <div className="flex justify-center">{cell(habit, item)}</div>
                      </td>
                    ))}
                    <td className="text-center">{percent(row.adherence)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
