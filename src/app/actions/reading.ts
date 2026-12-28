"use server";

import { db } from "@/db";
import { deleteLastSession, recordProgress } from "@/db/queries/sessions";
import { todayLocal } from "@/lib/date";
import { idSchema } from "@/lib/validation/common";
import { progressInputSchema } from "@/lib/validation/reading-session";
import { runAction, type ActionResult } from "./result";

export async function recordProgressAction(input: unknown): Promise<ActionResult> {
  return runAction(progressInputSchema, input, (progress) => recordProgress(db, progress, todayLocal()));
}

export async function deleteSessionAction(input: unknown): Promise<ActionResult> {
  return runAction(idSchema, input, (id) => deleteLastSession(db, id));
}
