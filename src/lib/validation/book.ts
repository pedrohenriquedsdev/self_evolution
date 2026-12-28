import { z } from "zod";
import { normalizeIsbn } from "../../domain/isbn";
import { dateStringSchema, idSchema } from "./common";
import { BOOK_FORMATS, BOOK_STATUSES } from "./enums";

const isbnSchema = z.string().transform((value, ctx) => {
  const isbn = normalizeIsbn(value);
  if (isbn) return isbn;
  ctx.addIssue({ code: "custom", message: "ISBN inválido" });
  return z.NEVER;
});

const bookFields = z.object({
  isbn: isbnSchema.nullable().default(null),
  title: z.string().trim().min(1),
  subtitle: z.string().nullable().default(null),
  authors: z.array(z.string().trim().min(1)),
  publisher: z.string().nullable().default(null),
  publishedYear: z.number().int().nullable().default(null),
  genre: z.string().trim().min(1),
  coverUrl: z.url({ protocol: /^https$/ }).nullable().default(null),
  format: z.enum(BOOK_FORMATS),
  status: z.enum(BOOK_STATUSES),
  totalPages: z.number().int().positive(),
  startedAt: dateStringSchema.nullable().default(null),
  finishedAt: dateStringSchema.nullable().default(null),
  targetFinishDate: dateStringSchema.nullable().default(null),
});

export const bookInputSchema = bookFields
  .extend({ currentPage: z.number().int().nonnegative().default(0) })
  .refine((book) => book.currentPage <= book.totalPages, {
    path: ["currentPage"],
    message: "currentPage cannot exceed totalPages",
  });

/** Editing never moves the current page: that goes through reading progress. */
export const bookUpdateSchema = bookFields;

export const reviewSchema = z.object({
  bookId: idSchema,
  rating: z.number().int().min(1).max(5).nullable(),
  review: z.string().nullable(),
});

export type BookInput = z.infer<typeof bookInputSchema>;
export type BookUpdate = z.infer<typeof bookUpdateSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
