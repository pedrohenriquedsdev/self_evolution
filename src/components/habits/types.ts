import type { TrackedHabit } from "@/domain/types";
import type { HABIT_CATEGORIES } from "@/lib/validation/enums";

/** A habit with everything the UI needs, serializable to client components. */
export interface HabitView extends TrackedHabit {
  title: string;
  description: string | null;
  category: (typeof HABIT_CATEGORIES)[number];
  icon: string;
  color: string;
  unit: string | null;
  isReadingLinked: boolean;
}
