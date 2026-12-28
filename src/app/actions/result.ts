import { revalidatePath } from "next/cache";
import { z } from "zod";
import { RuleError } from "@/db/queries/errors";

export type ActionResult = { ok: true } | { ok: false; error: string };

/** Validates the input, runs the write and refreshes every view. */
export async function runAction<T>(
  schema: z.ZodType<T>,
  input: unknown,
  write: (data: T) => Promise<unknown>,
): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: z.prettifyError(parsed.error) };

  try {
    await write(parsed.data);
  } catch (error) {
    if (error instanceof RuleError) return { ok: false, error: error.message };
    throw error;
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
