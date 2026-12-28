import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDb, type Db } from "@/db/client";

export async function createTempDb(): Promise<Db> {
  const file = join(mkdtempSync(join(tmpdir(), "habits-")), "test.sqlite");
  const db = createDb(`file:${file.replaceAll("\\", "/")}`);
  await migrate(db, { migrationsFolder: "src/db/migrations" });
  return db;
}
