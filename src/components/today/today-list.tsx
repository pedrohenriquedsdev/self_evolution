"use client";

import { useRouter } from "next/navigation";
import { HabitRow } from "@/components/habits/habit-row";
import type { HabitView } from "@/components/habits/types";
import { Progress } from "@/components/ui/progress";
import { summarizeDay } from "@/domain/day-summary";
import type { HabitDayLog, HabitStats } from "@/domain/types";
import { useHabitValues } from "@/hooks/use-habit-values";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { formatCount } from "@/lib/format";

interface Props {
  today: string;
  habits: HabitView[];
  logs: HabitDayLog[];
  stats: Record<string, HabitStats>;
}

export function TodayList({ today, habits, logs: saved, stats }: Props) {
  const router = useRouter();
  const { logs, setValue, error } = useHabitValues(saved);
  const summary = summarizeDay(habits, logs, today, today);
  const listed = summary.items.flatMap((item) => {
    const habit = habits.find((candidate) => candidate.id === item.habitId);
    const due = item.status === "done" || item.status === "open" || item.status === "optional";
    return habit && due ? [{ habit, value: item.value }] : [];
  });

  useHotkeys((key) => {
    if (key === "n") return router.push("/habits?new=1");
    const entry = /^[1-9]$/.test(key) ? listed[Number(key) - 1] : undefined;
    if (!entry) return;
    const { habit, value } = entry;
    const done = value >= habit.targetValue;
    // A shortcut never erases a typed quantity; booleans toggle.
    if (done && habit.goalType === "QUANTITATIVE") return;
    setValue({ habitId: habit.id, date: today, value: done ? 0 : habit.targetValue });
  });

  const unit = (habit: HabitView) => (habit.frequencyType === "X_PER_WEEK" ? "semana" : "dia");

  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <div className="flex justify-between text-sm">
          <span>Progresso do dia</span>
          <span>{summary.percent === null ? "—" : `${summary.percent}%`}</span>
        </div>
        <Progress value={summary.percent ?? 0} aria-label="Progresso do dia" />
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {listed.length === 0 && <p className="text-muted-foreground">Nada previsto para hoje.</p>}
      {listed.map(({ habit, value }, index) => (
        <HabitRow
          key={habit.id}
          habit={habit}
          value={value}
          shortcut={index < 9 ? index + 1 : undefined}
          onChange={(next) => setValue({ habitId: habit.id, date: today, value: next })}
          detail={`Streak ${formatCount(stats[habit.id]?.currentStreak ?? 0, unit(habit))} · recorde ${stats[habit.id]?.longestStreak ?? 0} · ${stats[habit.id]?.completionRate ?? 0}%`}
        />
      ))}
    </section>
  );
}
