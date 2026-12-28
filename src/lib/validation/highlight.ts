import { z } from "zod";
import { idSchema } from "./common";

export const highlightInputSchema = z.object({
  bookId: idSchema,
  pageNumber: z.number().int().positive().nullable().default(null),
  chapter: z.string().nullable().default(null),
  quote: z.string().trim().min(1),
  personalThought: z.string().nullable().default(null),
  tags: z.array(z.string().trim().min(1)).default([]),
});

export type HighlightInput = z.infer<typeof highlightInputSchema>;
