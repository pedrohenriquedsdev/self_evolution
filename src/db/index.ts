import { createDb, type Db } from "./client";

// Reused across hot reloads in development.
const globalForDb = globalThis as typeof globalThis & { habitsDb?: Db };

export const db = globalForDb.habitsDb ?? createDb();

if (process.env.NODE_ENV !== "production") globalForDb.habitsDb = db;
