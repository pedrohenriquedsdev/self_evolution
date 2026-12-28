"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { HabitIcon } from "./habit-icon";
import type { HabitView } from "./types";

interface Props {
  habit: HabitView;
  value: number;
  disabled?: boolean;
  onChange: (value: number) => void;
  /** Extra line under the title, such as the streak. */
  detail?: ReactNode;
  /** Visual history under the detail. */
  history?: ReactNode;
  shortcut?: number;
}

export function HabitRow({ habit, value, disabled, onChange, detail, history, shortcut }: Props) {
  const done = value >= habit.targetValue;

  const commit = (text: string) => {
    const next = Number(text);
    if (text !== "" && Number.isInteger(next) && next >= 0 && next !== value) onChange(next);
  };

  return (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <Checkbox
        aria-label={`Marcar ${habit.title}`}
        className="size-7 rounded-full border-2 [&_svg]:size-4!"
        style={done ? { backgroundColor: habit.color, borderColor: habit.color, color: "#fff" } : { borderColor: habit.color }}
        checked={done}
        disabled={disabled}
        onCheckedChange={(checked) => onChange(checked === true ? habit.targetValue : 0)}
      />
      <div className="min-w-32 flex-1 space-y-1">
        <p className={cn("flex items-center gap-2 font-medium", done && "text-muted-foreground")}>
          <HabitIcon name={habit.icon} color={habit.color} />
          {habit.title}
        </p>
        {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
        {history}
      </div>
      {habit.goalType === "QUANTITATIVE" && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
          <Input
            // Remounts when the saved value changes, discarding the stale draft.
            key={value}
            type="number"
            min={0}
            aria-label={`Valor de ${habit.title}`}
            className="h-9 w-20 text-center text-foreground"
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
        <kbd aria-hidden className="hidden size-6 items-center justify-center rounded-md border text-xs text-muted-foreground lg:flex">
          {shortcut}
        </kbd>
      )}
    </div>
  );
}
