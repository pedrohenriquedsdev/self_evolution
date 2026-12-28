"use server";

import { z } from "zod";
import { db } from "@/db";
import { archiveHabit, createHabit, updateHabit } from "@/db/queries/habits";
import { idSchema } from "@/lib/validation/common";
import { habitInputSchema } from "@/lib/validation/habit";
import { runAction, type ActionResult } from "./result";

export async function createHabitAction(input: unknown): Promise<ActionResult> {
  return runAction(habitInputSchema, input, (habit) => createHabit(db, habit));
}

export async function updateHabitAction(input: unknown): Promise<ActionResult> {
  const schema = z.object({ id: idSchema, habit: habitInputSchema });
  return runAction(schema, input, ({ id, habit }) => updateHabit(db, id, habit));
}

export async function archiveHabitAction(input: unknown): Promise<ActionResult> {
  return runAction(idSchema, input, (id) => archiveHabit(db, id));
}
