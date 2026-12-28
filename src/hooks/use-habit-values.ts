"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setHabitValueAction } from "@/app/actions/habit-logs";
import type { HabitDayLog } from "@/domain/types";

/** Logs that reflect a check-in immediately, while the server action is still running. */
export function useHabitValues(logs: HabitDayLog[]) {
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [optimisticLogs, apply] = useOptimistic(logs, (current, next: HabitDayLog) => [
    ...current.filter((log) => log.habitId !== next.habitId || log.date !== next.date),
    next,
  ]);

  const setValue = (log: HabitDayLog) => {
    startTransition(async () => {
      apply(log);
      const result = await setHabitValueAction(log);
      setError(result.ok ? null : result.error);
    });
  };

  return { logs: optimisticLogs, setValue, error };
}
