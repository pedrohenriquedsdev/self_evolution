import { mkdirSync, rmSync } from "node:fs";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDb } from "../src/db/client";
import { seed } from "../src/db/seed-data";

rmSync("e2e/.tmp", { recursive: true, force: true });
mkdirSync("e2e/.tmp", { recursive: true });

const db = createDb("file:./e2e/.tmp/e2e.sqlite");
await migrate(db, { migrationsFolder: "src/db/migrations" });
await seed(db);
