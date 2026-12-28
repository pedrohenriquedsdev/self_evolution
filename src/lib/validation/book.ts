import { z } from "zod";
import { dateStringSchema } from "./common";
import { BOOK_FORMATS, BOOK_STATUSES } from "./enums";

export const bookInputSchema = z
  .object({
    isbn: z.string().nullable().default(null),
    title: z.string().trim().min(1),
    subtitle: z.string().nullable().default(null),
    authors: z.array(z.string().trim().min(1)),
    publisher: z.string().nullable().default(null),
    publishedYear: z.number().int().nullable().default(null),
    genre: z.string().trim().min(1),
    coverUrl: z.url().nullable().default(null),
    format: z.enum(BOOK_FORMATS),
    status: z.enum(BOOK_STATUSES),
    totalPages: z.number().int().positive(),
    currentPage: z.number().int().nonnegative().default(0),
    startedAt: dateStringSchema.nullable().default(null),
    finishedAt: dateStringSchema.nullable().default(null),
    targetFinishDate: dateStringSchema.nullable().default(null),
    rating: z.number().int().min(1).max(5).nullable().default(null),
    review: z.string().nullable().default(null),
  })
  .refine((book) => book.currentPage <= book.totalPages, {
    path: ["currentPage"],
    message: "currentPage cannot exceed totalPages",
  });

export type BookInput = z.infer<typeof bookInputSchema>;
