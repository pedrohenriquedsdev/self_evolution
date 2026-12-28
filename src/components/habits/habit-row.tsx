"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { HabitIcon } from "./habit-icon";
import type { HabitView } from "./types";

interface Props {
  habit: HabitView;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
  /** Extra line under the title, such as the streak. */
  detail?: ReactNode;
  shortcut?: number;
}

export function HabitRow({ habit, value, disabled, onChange, detail, shortcut }: Props) {
  const done = value >= habit.targetValue;

  const commit = (text: string) => {
    const next = Number(text);
    if (text !== "" && Number.isInteger(next) && next >= 0 && next !== value) onChange(next);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
      <Checkbox
        aria-label={`Marcar ${habit.title}`}
        className="size-5"
        checked={done}
        disabled={disabled}
        onCheckedChange={(checked) => onChange(checked === true ? habit.targetValue : 0)}
      />
      <HabitIcon name={habit.icon} color={habit.color} />
      <div className="min-w-32 flex-1">
        <p className={done ? "line-through opacity-60" : undefined}>{habit.title}</p>
        {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
      </div>
      {habit.goalType === "QUANTITATIVE" && (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Input
            // Remounts when the saved value changes, discarding the stale draft.
            key={value}
            type="number"
            min={0}
            aria-label={`Valor de ${habit.title}`}
            className="w-20"
            defaultValue={value}
            disabled={disabled}
            onBlur={(event) => commit(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          />
          <span>
            / {habit.targetValue} {habit.unit}
          </span>
        </div>
      )}
      {shortcut !== undefined && (
        <Button asChild variant="outline" size="icon-xs" className="pointer-events-none hidden sm:flex">
          <kbd>{shortcut}</kbd>
        </Button>
      )}
    </div>
  );
}
