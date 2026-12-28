import { connection } from "next/server";
import { db } from "@/db";
import { exportData } from "@/db/queries/backup";
import { download } from "../download";

export async function GET() {
  await connection();
  return download(JSON.stringify(await exportData(db), null, 2), "backup", "json", "application/json");
}
