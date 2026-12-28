"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createHabitAction, updateHabitAction } from "@/app/actions/habits";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FREQUENCY_TYPES, GOAL_TYPES, HABIT_CATEGORIES } from "@/lib/validation/enums";
import { HABIT_ICONS } from "./habit-icon";
import type { HabitView } from "./types";

const LABELS: Record<string, string> = {
  HEALTH: "Saúde", STUDY: "Estudo", READING: "Leitura", MINDSET: "Mente", FINANCE: "Finanças", OTHER: "Outro",
  BOOLEAN: "Feito / não feito", QUANTITATIVE: "Quantidade",
  DAILY: "Todo dia", SPECIFIC_DAYS: "Dias específicos", X_PER_WEEK: "Vezes por semana",
};
const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
const SELECT = "h-8 w-full rounded-lg border border-input bg-background px-2 text-sm";

function Select({ name, label, value, options, onChange }: {
  name: string;
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={name}>{label}</Label>
      <select id={name} className={SELECT} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {LABELS[option] ?? option}
          </option>
        ))}
      </select>
    </div>
  );
}

export function HabitForm({ habit, onSaved }: { habit: HabitView | null; onSaved: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState({
    title: habit?.title ?? "",
    description: habit?.description ?? "",
    category: habit?.category ?? "OTHER",
    icon: habit?.icon ?? "heart",
    color: habit?.color ?? "#6366f1",
    goalType: habit?.goalType ?? "BOOLEAN",
    targetValue: String(habit?.targetValue ?? 1),
    unit: habit?.unit ?? "",
    frequencyType: habit?.frequencyType ?? "DAILY",
    frequencyDays: habit?.frequencyDays ?? [1, 2, 3, 4, 5],
    frequencyTarget: String(habit?.frequencyTarget ?? 3),
    isReadingLinked: habit?.isReadingLinked ?? false,
  });
  const set = (change: Partial<typeof form>) => setForm((current) => ({ ...current, ...change }));
  const quantitative = form.goalType === "QUANTITATIVE";

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const input = {
      ...form,
      description: form.description.trim() || null,
      targetValue: quantitative ? Number(form.targetValue) : 1,
      unit: quantitative ? form.unit.trim() || null : null,
      frequencyDays: form.frequencyType === "SPECIFIC_DAYS" ? form.frequencyDays : null,
      frequencyTarget: form.frequencyType === "X_PER_WEEK" ? Number(form.frequencyTarget) : null,
    };
    startTransition(async () => {
      const result = habit
        ? await updateHabitAction({ id: habit.id, habit: input })
        : await createHabitAction(input);
      if (result.ok) onSaved();
      else setError(result.error);
    });
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="space-y-1">
        <Label htmlFor="title">Título</Label>
        <Input id="title" required value={form.title} onChange={(e) => set({ title: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="description">Descrição</Label>
        <Input id="description" value={form.description} onChange={(e) => set({ description: e.target.value })} />
      </div>
      <div className="grid grid-cols-[1fr_1fr_4rem] gap-2">
        <Select name="category" label="Categoria" value={form.category} options={HABIT_CATEGORIES}
          onChange={(value) => set({ category: value as typeof form.category })} />
        <Select name="icon" label="Ícone" value={form.icon} options={Object.keys(HABIT_ICONS)}
          onChange={(value) => set({ icon: value })} />
        <div className="space-y-1">
          <Label htmlFor="color">Cor</Label>
          <Input id="color" type="color" value={form.color} onChange={(e) => set({ color: e.target.value })} />
        </div>
      </div>
      <Select name="goalType" label="Tipo de meta" value={form.goalType} options={GOAL_TYPES}
        onChange={(value) => set({ goalType: value as typeof form.goalType })} />
      {quantitative && (
        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1">
            <Label htmlFor="targetValue">Meta</Label>
            <Input id="targetValue" type="number" min={1} required value={form.targetValue}
              onChange={(e) => set({ targetValue: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="unit">Unidade</Label>
            <Input id="unit" value={form.unit} onChange={(e) => set({ unit: e.target.value })} />
          </div>
        </div>
      )}
      <Select name="frequencyType" label="Frequência" value={form.frequencyType} options={FREQUENCY_TYPES}
        onChange={(value) => set({ frequencyType: value as typeof form.frequencyType })} />
      {form.frequencyType === "SPECIFIC_DAYS" && (
        <fieldset className="flex flex-wrap gap-3">
          <legend className="sr-only">Dias da semana</legend>
          {WEEKDAYS.map((label, index) => (
            <Label key={label} className="flex items-center gap-1">
              <Checkbox
                checked={form.frequencyDays.includes(index + 1)}
                onCheckedChange={(checked) =>
                  set({
                    frequencyDays: checked === true
                      ? [...form.frequencyDays, index + 1].sort()
                      : form.frequencyDays.filter((day) => day !== index + 1),
                  })
                }
              />
              {label}
            </Label>
          ))}
        </fieldset>
      )}
      {form.frequencyType === "X_PER_WEEK" && (
        <div className="space-y-1">
          <Label htmlFor="frequencyTarget">Vezes por semana</Label>
          <Input id="frequencyTarget" type="number" min={1} max={7} required value={form.frequencyTarget}
            onChange={(e) => set({ frequencyTarget: e.target.value })} />
        </div>
      )}
      <Label className="flex items-center gap-2">
        <Checkbox checked={form.isReadingLinked}
          onCheckedChange={(checked) => set({ isReadingLinked: checked === true })} />
        Atualizar automaticamente com a leitura
      </Label>
      {error && <p role="alert" className="text-sm whitespace-pre-line text-destructive">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Salvando…" : "Salvar"}
      </Button>
    </form>
  );
}
