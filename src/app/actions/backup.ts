"use server";

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { exportData, importData } from "@/db/queries/backup";
import { backupSchema } from "@/lib/validation/backup";

export type ImportResult = { ok: true; copy: string } | { ok: false; error: string };

const fail = (error: string): ImportResult => ({ ok: false, error });

export async function importBackupAction(form: FormData): Promise<ImportResult> {
  const file = form.get("file");
  if (form.get("confirmation") !== "SUBSTITUIR") return fail("Digite SUBSTITUIR para confirmar.");
  if (!(file instanceof File) || file.size === 0) return fail("Escolha um arquivo JSON.");

  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    return fail("O arquivo não é um JSON válido.");
  }
  const parsed = backupSchema.safeParse(json);
  if (!parsed.success) {
    const issues = parsed.error.issues.slice(0, 3).map((issue) => `${issue.path.join(".")}: ${issue.message}`);
    return fail(`Arquivo não reconhecido como backup.\n${issues.join("\n")}`);
  }

  // The current data is saved first, in the same format, so it can be imported back.
  const directory = process.env.BACKUP_DIR || "backups";
  await mkdir(directory, { recursive: true });
  const copy = join(directory, `antes-da-importacao-${new Date().toISOString().replaceAll(":", "-")}.json`);
  await writeFile(copy, JSON.stringify(await exportData(db)), { flag: "wx" });

  try {
    await importData(db, parsed.data);
  } catch {
    return fail("Os dados do arquivo são inconsistentes. Nada foi alterado.");
  }
  revalidatePath("/", "layout");
  return { ok: true, copy };
}
