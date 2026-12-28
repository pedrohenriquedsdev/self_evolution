import { z } from "zod";
import { dateStringSchema } from "./common";
import { BOOK_FORMATS, BOOK_STATUSES, FREQUENCY_TYPES, GOAL_TYPES, HABIT_CATEGORIES } from "./enums";

const id = z.string().min(1);
const instant = z.iso.datetime().transform((value) => new Date(value));
const int = z.number().int();
const text = z.string().nullable();

/** One row per database column. References and uniqueness are enforced by the database. */
export const backupSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  habits: z.array(z.strictObject({
    id, title: z.string(), description: text, category: z.enum(HABIT_CATEGORIES), icon: z.string(),
    color: z.string(), goalType: z.enum(GOAL_TYPES), targetValue: int.positive(), unit: text,
    frequencyType: z.enum(FREQUENCY_TYPES), frequencyDays: z.array(int.min(1).max(7)).nullable(),
    frequencyTarget: int.min(1).max(7).nullable(), isReadingLinked: z.boolean(),
    archivedAt: instant.nullable(), createdAt: instant,
  })),
  habitLogs: z.array(z.strictObject({
    id, habitId: id, date: dateStringSchema, value: int.nonnegative(), completed: z.boolean(), note: text,
  })),
  books: z.array(z.strictObject({
    id, isbn: text, title: z.string(), subtitle: text, authors: z.array(z.string()), publisher: text,
    publishedYear: int.nullable(), genre: z.string(), coverUrl: z.url({ protocol: /^https$/ }).nullable(),
    format: z.enum(BOOK_FORMATS), status: z.enum(BOOK_STATUSES), totalPages: int.positive(),
    currentPage: int.nonnegative(), startedAt: dateStringSchema.nullable(),
    finishedAt: dateStringSchema.nullable(), targetFinishDate: dateStringSchema.nullable(),
    rating: int.min(1).max(5).nullable(), review: text, createdAt: instant,
  })),
  readingSessions: z.array(z.strictObject({
    id, bookId: id, date: dateStringSchema, startPage: int.nonnegative(), endPage: int.nonnegative(),
    pagesRead: int.nonnegative(), durationMinutes: int.positive().nullable(), notes: text,
  })),
  bookHighlights: z.array(z.strictObject({
    id, bookId: id, pageNumber: int.positive().nullable(), chapter: text, quote: z.string(),
    personalThought: text, tags: z.array(z.string()), createdAt: instant,
  })),
});

export type Backup = z.infer<typeof backupSchema>;
