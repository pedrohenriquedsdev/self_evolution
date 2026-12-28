import { asc, eq, sql } from "drizzle-orm";
import type { HabitInput } from "@/lib/validation/habit";
import type { Db } from "../client";
import { habitLogs, habits } from "../schema";
import { RuleError } from "./errors";

export type HabitRecord = typeof habits.$inferSelect;

export function listHabits(db: Db): Promise<HabitRecord[]> {
  return db.select().from(habits).orderBy(asc(habits.createdAt), asc(habits.title));
}

export async function createHabit(db: Db, input: HabitInput): Promise<string> {
  const id = crypto.randomUUID();
  await db.insert(habits).values({ ...input, id });
  return id;
}

export async function updateHabit(db: Db, id: string, input: HabitInput): Promise<void> {
  await db.transaction(async (tx) => {
    const [current] = await tx.select().from(habits).where(eq(habits.id, id));
    if (!current) throw new RuleError("Hábito não encontrado.");

    if (current.goalType !== input.goalType) {
      const [history] = await tx.select().from(habitLogs).where(eq(habitLogs.habitId, id)).limit(1);
      if (history) throw new RuleError("Não dá para mudar o tipo de meta de um hábito com histórico.");
    }

    await tx.update(habits).set(input).where(eq(habits.id, id));
    await tx
      .update(habitLogs)
      .set({ completed: sql`${habitLogs.value} >= ${input.targetValue}` })
      .where(eq(habitLogs.habitId, id));
  });
}

export async function archiveHabit(db: Db, id: string): Promise<void> {
  await db.update(habits).set({ archivedAt: new Date() }).where(eq(habits.id, id));
}
