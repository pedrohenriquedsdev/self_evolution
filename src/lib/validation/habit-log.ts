import { z } from "zod";
import { dateStringSchema, idSchema } from "./common";

/** `completed` is not an input: it is derived from value and the habit target. */
export const habitLogInputSchema = z.object({
  habitId: idSchema,
  date: dateStringSchema,
  value: z.number().int().nonnegative(),
  note: z.string().nullable().default(null),
});

export type HabitLogInput = z.infer<typeof habitLogInputSchema>;
