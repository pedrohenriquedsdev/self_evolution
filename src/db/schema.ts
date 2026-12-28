import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";
import {
  BOOK_FORMATS,
  BOOK_STATUSES,
  FREQUENCY_TYPES,
  GOAL_TYPES,
  HABIT_CATEGORIES,
} from "../lib/validation/enums";

const id = () => text("id").primaryKey().$defaultFn(() => crypto.randomUUID());
const createdAt = () =>
  integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date());

export const habits = sqliteTable("habits", {
  id: id(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category", { enum: HABIT_CATEGORIES }).notNull(),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  goalType: text("goal_type", { enum: GOAL_TYPES }).notNull(),
  targetValue: integer("target_value").notNull().default(1),
  unit: text("unit"),
  frequencyType: text("frequency_type", { enum: FREQUENCY_TYPES }).notNull(),
  frequencyDays: text("frequency_days", { mode: "json" }).$type<number[]>(),
  frequencyTarget: integer("frequency_target"),
  isReadingLinked: integer("is_reading_linked", { mode: "boolean" }).notNull().default(false),
  archivedAt: integer("archived_at", { mode: "timestamp" }),
  createdAt: createdAt(),
});

export const habitLogs = sqliteTable(
  "habit_logs",
  {
    id: id(),
    habitId: text("habit_id").notNull().references(() => habits.id, { onDelete: "restrict" }),
    date: text("date").notNull(),
    value: integer("value").notNull(),
    completed: integer("completed", { mode: "boolean" }).notNull(),
    note: text("note"),
  },
  (table) => [unique("habit_logs_habit_date_unique").on(table.habitId, table.date)],
);

export const books = sqliteTable(
  "books",
  {
    id: id(),
    isbn: text("isbn"),
    title: text("title").notNull(),
    subtitle: text("subtitle"),
    authors: text("authors", { mode: "json" }).$type<string[]>().notNull(),
    publisher: text("publisher"),
    publishedYear: integer("published_year"),
    genre: text("genre").notNull(),
    coverUrl: text("cover_url"),
    format: text("format", { enum: BOOK_FORMATS }).notNull(),
    status: text("status", { enum: BOOK_STATUSES }).notNull(),
    totalPages: integer("total_pages").notNull(),
    currentPage: integer("current_page").notNull().default(0),
    startedAt: text("started_at"),
    finishedAt: text("finished_at"),
    targetFinishDate: text("target_finish_date"),
    rating: integer("rating"),
    review: text("review"),
    createdAt: createdAt(),
  },
  (table) => [
    index("books_isbn_idx").on(table.isbn),
    check("books_total_pages_check", sql`${table.totalPages} > 0`),
    check("books_current_page_check", sql`${table.currentPage} between 0 and ${table.totalPages}`),
    check("books_rating_check", sql`${table.rating} between 1 and 5`),
  ],
);

export const readingSessions = sqliteTable("reading_sessions", {
  id: id(),
  bookId: text("book_id").notNull().references(() => books.id, { onDelete: "restrict" }),
  date: text("date").notNull(),
  startPage: integer("start_page").notNull(),
  endPage: integer("end_page").notNull(),
  pagesRead: integer("pages_read").notNull(),
  durationMinutes: integer("duration_minutes"),
  notes: text("notes"),
});

export const bookHighlights = sqliteTable("book_highlights", {
  id: id(),
  bookId: text("book_id").notNull().references(() => books.id, { onDelete: "restrict" }),
  pageNumber: integer("page_number"),
  chapter: text("chapter"),
  quote: text("quote").notNull(),
  personalThought: text("personal_thought"),
  tags: text("tags", { mode: "json" }).$type<string[]>().notNull(),
  createdAt: createdAt(),
});
