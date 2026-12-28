import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { migrate } from "drizzle-orm/libsql/migrator";
import { beforeAll, describe, expect, it } from "vitest";
import { createDb, type Db } from "@/db/client";
import { habitLogs, habits, books, readingSessions } from "@/db/schema";
import { seed } from "@/db/seed-data";

let db: Db;

beforeAll(async () => {
  const file = join(mkdtempSync(join(tmpdir(), "habits-")), "test.sqlite");
  db = createDb(`file:${file.replaceAll("\\", "/")}`);
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  await seed(db);
});

describe("schema and seed", () => {
  it("seeds 3 habits and 3 books, and refuses to run twice", async () => {
    expect(await db.select().from(habits)).toHaveLength(3);
    expect(await db.select().from(books)).toHaveLength(3);
    await expect(seed(db)).rejects.toThrow("not empty");
  });

  it("keeps each book's current page equal to the sum of its sessions", async () => {
    const sessions = await db.select().from(readingSessions);
    for (const book of await db.select().from(books)) {
      const read = sessions.filter((s) => s.bookId === book.id).reduce((sum, s) => sum + s.pagesRead, 0);
      expect(read).toBe(book.currentPage);
    }
  });

  it("allows one log per habit per day", async () => {
    const [log] = await db.select().from(habitLogs).limit(1);
    if (!log) throw new Error("seed has no logs");
    await expect(
      db.insert(habitLogs).values({ habitId: log.habitId, date: log.date, value: 1, completed: true }),
    ).rejects.toThrow();
  });

  it("restricts deleting a habit that has history", async () => {
    const [habit] = await db.select().from(habits).limit(1);
    if (!habit) throw new Error("seed has no habits");
    await expect(db.delete(habits).where(eq(habits.id, habit.id))).rejects.toThrow();
  });
});
