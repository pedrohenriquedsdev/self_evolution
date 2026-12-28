import { connection } from "next/server";
import { PageHeader } from "@/components/page-header";
import { ImportForm } from "@/components/backup/import-form";
import { Button } from "@/components/ui/button";
import { isLocalDatabase } from "@/db/client";

const TABLES = [
  ["habits", "Hábitos"],
  ["habit_logs", "Registros diários"],
  ["books", "Livros"],
  ["reading_sessions", "Sessões de leitura"],
  ["book_highlights", "Citações"],
] as const;

export default async function BackupPage() {
  await connection();

  return (
    <>
      <PageHeader title="Backup" />
      <section className="surface space-y-3 p-5">
        <h2 className="text-lg font-semibold">Exportar</h2>
        {/* Plain anchors: these are file downloads, not page navigations. */}
        <div className="flex flex-wrap gap-2">
          <Button asChild><a href="/api/backup/json" download>Tudo em JSON</a></Button>
          {isLocalDatabase() && (
            <Button asChild variant="outline"><a href="/api/backup/sqlite" download>Arquivo .sqlite</a></Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">CSV, para análise externa:</p>
        <div className="flex flex-wrap gap-2">
          {TABLES.map(([table, label]) => (
            <Button key={table} asChild variant="outline" size="sm">
              <a href={`/api/backup/csv/${table}`} download>{label}</a>
            </Button>
          ))}
        </div>
      </section>
      <section className="surface space-y-3 p-5">
        <h2 className="text-lg font-semibold">Importar</h2>
        <p className="text-sm text-muted-foreground">
          Substitui todos os dados atuais. Uma cópia deles é salva no computador antes.
        </p>
        <ImportForm />
      </section>
    </>
  );
}
