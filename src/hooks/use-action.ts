"use client";

import { useState, useTransition } from "react";
import type { ActionResult } from "@/app/actions/result";

/** Runs a server action, keeping its pending state and error message. */
export function useAction() {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>, onSuccess?: () => void) => {
    startTransition(async () => {
      const result = await action();
      setError(result.ok ? null : result.error);
      if (result.ok) onSuccess?.();
    });
  };

  return { run, pending, error };
}
