"use server";

import { z } from "zod";
import { db } from "@/db";
import { createHighlight, deleteHighlight, updateHighlight } from "@/db/queries/highlights";
import { idSchema } from "@/lib/validation/common";
import { highlightInputSchema } from "@/lib/validation/highlight";
import { runAction, type ActionResult } from "./result";

export async function createHighlightAction(input: unknown): Promise<ActionResult> {
  return runAction(highlightInputSchema, input, (highlight) => createHighlight(db, highlight));
}

export async function updateHighlightAction(input: unknown): Promise<ActionResult> {
  const schema = z.object({ id: idSchema, highlight: highlightInputSchema });
  return runAction(schema, input, ({ id, highlight }) => updateHighlight(db, id, highlight));
}

export async function deleteHighlightAction(input: unknown): Promise<ActionResult> {
  return runAction(idSchema, input, (id) => deleteHighlight(db, id));
}
