import { and, eq } from "drizzle-orm";
import { toLocalDateString } from "@/lib/date";
import type { Db } from "../client";
import { habitLogs, habits } from "../schema";
import { RuleError } from "./errors";

export type LogRecord = typeof habitLogs.$inferSelect;

interface LogKey {
  habitId: string;
  date: string;
}

export function listLogs(db: Db): Promise<LogRecord[]> {
  return db.select().from(habitLogs);
}

export function setLogValue(db: Db, { value, ...key }: LogKey & { value: number }, today: string): Promise<void> {
  return writeLog(db, key, { value }, today);
}

export function setLogNote(db: Db, { note, ...key }: LogKey & { note: string | null }, today: string): Promise<void> {
  return writeLog(db, key, { note }, today);
}

/** Changes one field of a day's log, keeping the other. An empty log is removed. */
async function writeLog(
  db: Db,
  { habitId, date }: LogKey,
  change: { value?: number; note?: string | null },
  today: string,
): Promise<void> {
  await db.transaction(async (tx) => {
    const [habit] = await tx.select().from(habits).where(eq(habits.id, habitId));
    if (!habit) throw new RuleError("Hábito não encontrado.");
    if (habit.archivedAt) throw new RuleError("Hábito arquivado é somente leitura.");
    if (date > today) throw new RuleError("Não é possível registrar uma data futura.");
    if (date < toLocalDateString(habit.createdAt)) {
      throw new RuleError("Data anterior à criação do hábito.");
    }

    const sameDay = and(eq(habitLogs.habitId, habitId), eq(habitLogs.date, date));
    const [current] = await tx.select().from(habitLogs).where(sameDay);
    const value = change.value ?? current?.value ?? 0;
    const note = change.note === undefined ? (current?.note ?? null) : change.note;

    if (value === 0 && !note) {
      await tx.delete(habitLogs).where(sameDay);
      return;
    }

    const fields = { value, note, completed: value >= habit.targetValue };
    await tx
      .insert(habitLogs)
      .values({ habitId, date, ...fields })
      .onConflictDoUpdate({ target: [habitLogs.habitId, habitLogs.date], set: fields });
  });
}
