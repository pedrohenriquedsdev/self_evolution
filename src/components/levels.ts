import type { IntensityLevel } from "@/domain/types";

const LEVELS = [
  "bg-(--level-0)",
  "bg-(--level-1)",
  "bg-(--level-2)",
  "bg-(--level-3) text-primary-foreground",
] as const;

/** One hue: the more complete the day, the stronger the cell. */
export function levelClass(level: IntensityLevel | null): string {
  return level === null ? "border border-border" : LEVELS[level];
}

export const LEVEL_LABELS = ["0%", "<50%", "<100%", "100%"] as const;
