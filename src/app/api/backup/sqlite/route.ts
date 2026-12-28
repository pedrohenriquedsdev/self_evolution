import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connection } from "next/server";
import { db } from "@/db";
import { isLocalDatabase } from "@/db/client";
import { snapshotSqlite } from "@/db/queries/backup";
import { download } from "../download";

export async function GET() {
  await connection();
  if (!isLocalDatabase()) {
    return new Response("Disponível apenas com banco local.", { status: 404 });
  }

  const directory = await mkdtemp(join(tmpdir(), "habits-export-"));
  try {
    const file = join(directory, "snapshot.sqlite");
    await snapshotSqlite(db, file);
    return download(new Uint8Array(await readFile(file)), "banco", "sqlite", "application/vnd.sqlite3");
  } finally {
    // Windows may still hold the file for a moment; a leftover in tmp is harmless.
    await rm(directory, { recursive: true, force: true }).catch(() => {});
  }
}
