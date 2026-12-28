import { describe, expect, it } from "vitest";
import { bookInputSchema } from "@/lib/validation/book";
import { dateStringSchema } from "@/lib/validation/common";
import { habitInputSchema } from "@/lib/validation/habit";
import { readingSessionInputSchema } from "@/lib/validation/reading-session";

const habit = {
  title: "Treinar", category: "HEALTH", icon: "dumbbell", color: "#000",
  goalType: "BOOLEAN", frequencyType: "DAILY",
};

describe("validation schemas", () => {
  it("rejects dates that do not exist", () => {
    expect(dateStringSchema.safeParse("2028-02-29").success).toBe(true);
    expect(dateStringSchema.safeParse("2026-02-29").success).toBe(false);
  });

  it("requires frequency data matching the frequency type", () => {
    expect(habitInputSchema.safeParse(habit).success).toBe(true);
    expect(habitInputSchema.safeParse({ ...habit, frequencyType: "SPECIFIC_DAYS", frequencyDays: [] }).success).toBe(false);
    expect(habitInputSchema.safeParse({ ...habit, frequencyType: "SPECIFIC_DAYS", frequencyDays: [0] }).success).toBe(false);
    expect(habitInputSchema.safeParse({ ...habit, frequencyType: "X_PER_WEEK" }).success).toBe(false);
  });

  it("rejects a current page beyond the book", () => {
    const book = { title: "A", authors: [], genre: "x", format: "EBOOK", status: "READING", totalPages: 10 };
    expect(bookInputSchema.safeParse({ ...book, currentPage: 10 }).success).toBe(true);
    expect(bookInputSchema.safeParse({ ...book, currentPage: 11 }).success).toBe(false);
  });

  it("rejects a session that does not advance", () => {
    const session = { bookId: crypto.randomUUID(), date: "2026-01-01", startPage: 5, endPage: 5 };
    expect(readingSessionInputSchema.safeParse(session).success).toBe(false);
  });
});
