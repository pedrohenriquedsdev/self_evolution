import { beforeEach, describe, expect, it } from "vitest";
import type { Db } from "@/db/client";
import { archiveHabit, createHabit, listHabits, updateHabit } from "@/db/queries/habits";
import { listLogs, setLogNote, setLogValue } from "@/db/queries/logs";
import { toLocalDateString } from "@/lib/date";
import { habitInputSchema } from "@/lib/validation/habit";
import { createTempDb } from "./temp-db";

const water = {
  title: "Beber água", category: "HEALTH", icon: "droplet", color: "#0ea5e9",
  goalType: "QUANTITATIVE", targetValue: 2000, frequencyType: "DAILY",
} as const;
const today = toLocalDateString(new Date());

let db: Db;
let habitId: string;

beforeEach(async () => {
  db = await createTempDb();
  habitId = await createHabit(db, habitInputSchema.parse(water));
});

const log = async () => (await listLogs(db))[0];

describe("habit logs", () => {
  it("deriva completed do valor e preserva a nota", async () => {
    await setLogNote(db, { habitId, date: today, note: "calor" }, today);
    await setLogValue(db, { habitId, date: today, value: 2000 }, today);
    expect(await log()).toMatchObject({ value: 2000, completed: true, note: "calor" });
    await setLogValue(db, { habitId, date: today, value: 0 }, today);
    expect(await log()).toMatchObject({ value: 0, completed: false, note: "calor" });
  });

  it("apaga o log que ficou sem valor e sem nota", async () => {
    await setLogValue(db, { habitId, date: today, value: 100 }, today);
    await setLogValue(db, { habitId, date: today, value: 0 }, today);
    expect(await listLogs(db)).toEqual([]);
  });

  it("bloqueia futuro, antes da criação e hábito arquivado", async () => {
    await expect(setLogValue(db, { habitId, date: "2999-01-01", value: 1 }, today)).rejects.toThrow("futura");
    await expect(setLogValue(db, { habitId, date: "2000-01-01", value: 1 }, today)).rejects.toThrow("anterior");
    await archiveHabit(db, habitId);
    await expect(setLogValue(db, { habitId, date: today, value: 1 }, today)).rejects.toThrow("arquivado");
  });
});

describe("habits", () => {
  it("mudar a meta recalcula completed no histórico", async () => {
    await setLogValue(db, { habitId, date: today, value: 1500 }, today);
    await updateHabit(db, habitId, habitInputSchema.parse({ ...water, targetValue: 1000 }));
    expect(await log()).toMatchObject({ completed: true });
  });

  it("bloqueia mudança de tipo de meta quando há histórico", async () => {
    await setLogValue(db, { habitId, date: today, value: 1 }, today);
    const asBoolean = habitInputSchema.parse({ ...water, goalType: "BOOLEAN", targetValue: 1 });
    await expect(updateHabit(db, habitId, asBoolean)).rejects.toThrow("tipo de meta");
  });

  it("arquiva sem apagar", async () => {
    await archiveHabit(db, habitId);
    const [habit] = await listHabits(db);
    expect(habit?.archivedAt).toBeInstanceOf(Date);
  });
});
