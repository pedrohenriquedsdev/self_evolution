import { z } from "zod";
import { dateStringSchema, idSchema } from "./common";

/** `pagesRead` is not an input: it is endPage - startPage. */
export const readingSessionInputSchema = z
  .object({
    bookId: idSchema,
    date: dateStringSchema,
    startPage: z.number().int().nonnegative(),
    endPage: z.number().int().positive(),
    durationMinutes: z.number().int().positive().nullable().default(null),
    notes: z.string().nullable().default(null),
  })
  .refine((session) => session.endPage > session.startPage, {
    path: ["endPage"],
    message: "endPage must be greater than startPage",
  });

export type ReadingSessionInput = z.infer<typeof readingSessionInputSchema>;
