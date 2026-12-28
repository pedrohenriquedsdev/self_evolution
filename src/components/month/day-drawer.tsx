"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setHabitNoteAction } from "@/app/actions/habit-logs";
import { HabitRow } from "@/components/habits/habit-row";
import type { HabitView } from "@/components/habits/types";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { summarizeDay } from "@/domain/day-summary";
import type { HabitDayLog } from "@/domain/types";
import { useHabitValues } from "@/hooks/use-habit-values";
import { formatCount, formatDate } from "@/lib/format";

interface Props {
  date: string;
  today: string;
  habits: HabitView[];
  logs: HabitDayLog[];
  notes: Record<string, string>;
  reading: { title: string; pages: number }[];
  closeHref: string;
}

function Note({ habit, date, note }: { habit: HabitView; date: string; note: string }) {
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const save = (text: string) => {
    const next = text.trim();
    if (next === note) return;
    startTransition(async () => {
      const result = await setHabitNoteAction({ habitId: habit.id, date, note: next || null });
      setError(result.ok ? null : result.error);
    });
  };

  return (
    <>
      <Textarea aria-label={`Nota de ${habit.title}`} placeholder="Nota do dia" defaultValue={note}
        disabled={habit.archivedOn !== null} onBlur={(event) => save(event.target.value)} />
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </>
  );
}

export function DayDrawer({ date, today, habits, logs: saved, notes, reading, closeHref }: Props) {
  const router = useRouter();
  const { logs, setValue, error } = useHabitValues(saved);
  const items = summarizeDay(habits, logs, date, today).items.filter(
    (item) => item.status !== "inactive" && item.status !== "future",
  );

  return (
    <Sheet open onOpenChange={(open) => !open && router.push(closeHref, { scroll: false })}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="first-letter:uppercase">
            {formatDate(date, { weekday: "long", day: "numeric", month: "long" })}
          </SheetTitle>
          <SheetDescription>
            {reading.length === 0
              ? "Nenhuma página lida."
              : reading.map((entry) => `${formatCount(entry.pages, "página")} de ${entry.title}`).join(" · ")}
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-4">
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {items.length === 0 && <p className="text-muted-foreground">Nenhum hábito neste dia.</p>}
          {items.map((item) => {
            const habit = habits.find((candidate) => candidate.id === item.habitId);
            if (!habit) return null;
            return (
              <div key={habit.id} className="surface pb-3 [&>textarea]:mx-3 [&>textarea]:w-[calc(100%-1.5rem)]">
                <HabitRow habit={habit} value={item.value} disabled={habit.archivedOn !== null}
                  detail={item.status === "off" ? "Folga" : undefined}
                  onChange={(value) => setValue({ habitId: habit.id, date, value })} />
                <Note key={`${habit.id}-${date}`} habit={habit} date={date} note={notes[habit.id] ?? ""} />
              </div>
            );
          })}
        </div>
      </SheetContent>
    </Sheet>
  );
}
