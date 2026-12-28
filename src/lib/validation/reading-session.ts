import { z } from "zod";
import { idSchema } from "./common";

/** The date is always today and the start page is the book's current page. */
export const progressInputSchema = z.object({
  bookId: idSchema,
  newPage: z.number().int().nonnegative(),
  durationMinutes: z.number().int().positive().nullable().default(null),
  notes: z.string().nullable().default(null),
});

export type ProgressInput = z.infer<typeof progressInputSchema>;
