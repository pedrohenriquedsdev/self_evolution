"use server";

import { db } from "@/db";
import { setLogNote, setLogValue } from "@/db/queries/logs";
import { todayLocal } from "@/lib/date";
import { habitLogInputSchema } from "@/lib/validation/habit-log";
import { runAction, type ActionResult } from "./result";

const valueSchema = habitLogInputSchema.pick({ habitId: true, date: true, value: true });
const noteSchema = habitLogInputSchema.pick({ habitId: true, date: true, note: true });

export async function setHabitValueAction(input: unknown): Promise<ActionResult> {
  return runAction(valueSchema, input, (data) => setLogValue(db, data, todayLocal()));
}

export async function setHabitNoteAction(input: unknown): Promise<ActionResult> {
  return runAction(noteSchema, input, (data) => setLogNote(db, data, todayLocal()));
}
