"use client";

import { Archive, Pencil, Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { archiveHabitAction } from "@/app/actions/habits";
import { NoHabits } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useHotkeys } from "@/hooks/use-hotkeys";
import { HabitForm } from "./habit-form";
import { HabitIcon } from "./habit-icon";
import type { HabitView } from "./types";

/** null = closed, "new" = creating, otherwise the habit being edited. */
type Editing = HabitView | "new" | null;

export function HabitManager({ habits, openNew }: { habits: HabitView[]; openNew: boolean }) {
  const [editing, setEditing] = useState<Editing>(openNew ? "new" : null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  useHotkeys((key) => key === "n" && setEditing("new"));

  const active = habits.filter((habit) => !habit.archivedOn);
  const archived = habits.filter((habit) => habit.archivedOn);

  const archive = (habit: HabitView) => {
    if (!window.confirm(`Arquivar "${habit.title}"? O histórico é mantido, mas não dá para desfazer pela tela.`)) return;
    startTransition(async () => {
      const result = await archiveHabitAction(habit.id);
      setError(result.ok ? null : result.error);
    });
  };

  return (
    <>
      <PageHeader title="Hábitos">
        <Button size="lg" onClick={() => setEditing("new")}>
          <Plus /> Novo hábito
        </Button>
      </PageHeader>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {habits.length === 0 && <NoHabits />}
      <ul className={active.length ? "surface divide-y" : "hidden"}>
        {active.map((habit) => (
          <li key={habit.id} className="flex items-center gap-3 px-4 py-3">
            <HabitIcon name={habit.icon} color={habit.color} />
            <span className="flex-1 font-medium">{habit.title}</span>
            <Button variant="ghost" size="icon" aria-label={`Editar ${habit.title}`} onClick={() => setEditing(habit)}>
              <Pencil />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Arquivar ${habit.title}`} disabled={pending} onClick={() => archive(habit)}>
              <Archive />
            </Button>
          </li>
        ))}
      </ul>
      {archived.length > 0 && (
        <details className="text-sm text-muted-foreground">
          <summary>Arquivados ({archived.length})</summary>
          <ul className="mt-2 space-y-1">
            {archived.map((habit) => (
              <li key={habit.id}>{habit.title}</li>
            ))}
          </ul>
        </details>
      )}
      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing === "new" ? "Novo hábito" : "Editar hábito"}</DialogTitle>
            <DialogDescription>Mudanças de meta ou frequência recalculam o histórico.</DialogDescription>
          </DialogHeader>
          {editing !== null && (
            <HabitForm habit={editing === "new" ? null : editing} onSaved={() => setEditing(null)} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
