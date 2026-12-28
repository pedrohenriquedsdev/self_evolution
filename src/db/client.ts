import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

const databaseUrl = () => process.env.DATABASE_URL ?? "file:./local.sqlite";

export const isLocalDatabase = () => databaseUrl().startsWith("file:");

export function createDb(url = databaseUrl()) {
  const client = createClient({ url, authToken: process.env.DATABASE_AUTH_TOKEN });
  return drizzle(client, { schema });
}

export type Db = ReturnType<typeof createDb>;
