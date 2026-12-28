import { z } from "zod";
import { FREQUENCY_TYPES, GOAL_TYPES, HABIT_CATEGORIES } from "./enums";

/** ISO weekday: 1 = Monday ... 7 = Sunday. */
export const weekdaySchema = z.number().int().min(1).max(7);

export const habitInputSchema = z
  .object({
    title: z.string().trim().min(1),
    description: z.string().nullable().default(null),
    category: z.enum(HABIT_CATEGORIES),
    icon: z.string().min(1),
    color: z.string().min(1),
    goalType: z.enum(GOAL_TYPES),
    targetValue: z.number().int().positive().default(1),
    unit: z.string().nullable().default(null),
    frequencyType: z.enum(FREQUENCY_TYPES),
    frequencyDays: z.array(weekdaySchema).nullable().default(null),
    frequencyTarget: z.number().int().min(1).max(7).nullable().default(null),
    isReadingLinked: z.boolean().default(false),
  })
  .superRefine((habit, ctx) => {
    if (habit.goalType === "BOOLEAN" && habit.targetValue !== 1) {
      ctx.addIssue({ code: "custom", path: ["targetValue"], message: "BOOLEAN habits have target 1" });
    }
    if (habit.frequencyType === "SPECIFIC_DAYS" && !habit.frequencyDays?.length) {
      ctx.addIssue({ code: "custom", path: ["frequencyDays"], message: "SPECIFIC_DAYS needs at least one day" });
    }
    if (habit.frequencyType === "X_PER_WEEK" && habit.frequencyTarget === null) {
      ctx.addIssue({ code: "custom", path: ["frequencyTarget"], message: "X_PER_WEEK needs a weekly target" });
    }
  });

export type HabitInput = z.infer<typeof habitInputSchema>;
