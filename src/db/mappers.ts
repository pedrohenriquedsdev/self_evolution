import type { TrackedHabit } from "@/domain/types";
import type { HabitView } from "@/components/habits/types";
import { toLocalDateString } from "@/lib/date";
import type { HabitRecord } from "./queries/habits";

export function toTrackedHabit(habit: HabitRecord): TrackedHabit {
  return {
    id: habit.id,
    goalType: habit.goalType,
    targetValue: habit.targetValue,
    frequencyType: habit.frequencyType,
    frequencyDays: habit.frequencyDays,
    frequencyTarget: habit.frequencyTarget,
    createdOn: toLocalDateString(habit.createdAt),
    archivedOn: habit.archivedAt ? toLocalDateString(habit.archivedAt) : null,
  };
}

export function toHabitView(habit: HabitRecord): HabitView {
  return {
    ...toTrackedHabit(habit),
    title: habit.title,
    description: habit.description,
    category: habit.category,
    icon: habit.icon,
    color: habit.color,
    unit: habit.unit,
    isReadingLinked: habit.isReadingLinked,
  };
}
