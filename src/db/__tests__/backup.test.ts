import { statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { createDb, type Db } from "@/db/client";
import { exportData, importData, snapshotSqlite } from "@/db/queries/backup";
import { seed } from "@/db/seed-data";
import { backupSchema } from "@/lib/validation/backup";
import { createTempDb } from "./temp-db";

let db: Db;

beforeEach(async () => {
  db = await createTempDb();
  await seed(db);
});

const serialized = async (source: Db) => JSON.stringify({ ...(await exportData(source)), exportedAt: "" });

describe("backup", () => {
  it("exporta e importa sem perder nada, inclusive a ordem das sessões", async () => {
    const data = backupSchema.parse(JSON.parse(JSON.stringify(await exportData(db))));
    const other = await createTempDb();
    await importData(other, data);
    expect(await serialized(other)).toBe(await serialized(db));
  });

  it("arquivo com referência quebrada não altera o banco", async () => {
    const before = await serialized(db);
    const data = backupSchema.parse(JSON.parse(JSON.stringify(await exportData(db))));
    data.habitLogs[0]!.habitId = "inexistente";
    await expect(importData(db, data)).rejects.toThrow();
    expect(await serialized(db)).toBe(before);
  });

  it("rejeita arquivo de outro formato", () => {
    expect(backupSchema.safeParse({ version: 2 }).success).toBe(false);
  });

  it("gera um .sqlite legível", async () => {
    const file = join(tmpdir(), `snapshot-${crypto.randomUUID()}.sqlite`);
    await snapshotSqlite(db, file);
    expect(statSync(file).size).toBeGreaterThan(0);
    const copy = createDb(`file:${file.replaceAll("\\", "/")}`);
    expect(await serialized(copy)).toBe(await serialized(db));
  });
});
