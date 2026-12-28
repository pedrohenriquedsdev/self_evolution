"use client";

import { useEffect, useEffectEvent } from "react";

/** Single-key shortcuts, ignored while typing, with modifiers or inside a dialog. */
export function useHotkeys(onKey: (key: string) => void) {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    const target = event.target as HTMLElement;
    if (target.isContentEditable || target.closest("input, textarea, select, [role=dialog]")) return;
    onKey(event.key.toLowerCase());
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handle(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}
