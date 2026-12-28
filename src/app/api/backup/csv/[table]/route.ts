import { getTableColumns } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db";
import { BACKUP_TABLES } from "@/db/queries/backup";
import { toCsv } from "@/domain/csv";
import { download } from "../../download";

export async function GET(_request: Request, { params }: RouteContext<"/api/backup/csv/[table]">) {
  await connection();
  const { table: name } = await params;
  if (!Object.hasOwn(BACKUP_TABLES, name)) return new Response("Tabela desconhecida.", { status: 404 });

  const table = BACKUP_TABLES[name as keyof typeof BACKUP_TABLES];
  const rows: Record<string, unknown>[] = await db.select().from(table);
  // The byte order mark makes Excel read the accents correctly.
  const csv = `\uFEFF${toCsv(Object.keys(getTableColumns(table)), rows)}`;
  return download(csv, name, "csv", "text/csv; charset=utf-8");
}
