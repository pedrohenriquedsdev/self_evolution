import type { IntensityLevel } from "@/domain/types";

/** One hue, light to dark: the more complete the day, the darker the cell. */
export function levelClass(level: IntensityLevel | null): string {
  if (level === null) return "bg-background border border-border";
  return ["bg-muted", "bg-emerald-200", "bg-emerald-400", "bg-emerald-700 text-white"][level] ?? "";
}

export const LEVEL_LABELS = ["0%", "<50%", "<100%", "100%"] as const;
