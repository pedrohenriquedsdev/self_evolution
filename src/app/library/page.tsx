import Link from "next/link";
import { connection } from "next/server";
import { z } from "zod";
import { SelectField, TextField } from "@/components/fields";
import { AddBookDialog } from "@/components/library/add-book-dialog";
import { BookCover } from "@/components/library/book-cover";
import { FORMAT_LABELS, STATUS_LABELS } from "@/components/library/labels";
import { Button } from "@/components/ui/button";
import { db } from "@/db";
import { listBooks } from "@/db/queries/books";
import { filterBooks } from "@/domain/book-filters";
import { BOOK_FORMATS, BOOK_STATUSES } from "@/lib/validation/enums";

const text = z.string().catch("");
const paramsSchema = z.object({
  q: text,
  genre: text,
  status: z.enum(BOOK_STATUSES).optional().catch(undefined),
  format: z.enum(BOOK_FORMATS).optional().catch(undefined),
  view: z.enum(["grid", "list"]).catch("grid"),
});

export default async function LibraryPage({ searchParams }: PageProps<"/library">) {
  await connection();
  const { q, genre, status, format, view } = paramsSchema.parse(await searchParams);
  const books = await listBooks(db);
  const found = filterBooks(books, { query: q, genre: genre || undefined, status, format });
  const genres = [...new Set(books.map((book) => book.genre))].sort();

  const viewHref = (next: string) =>
    `/library?${new URLSearchParams({ q, genre, status: status ?? "", format: format ?? "", view: next })}`;

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Biblioteca</h1>
        <AddBookDialog knownIsbns={books.flatMap((book) => book.isbn ?? [])} />
      </div>

      {/* Remounts when the URL changes, so the fields always show the applied filters. */}
      <form key={viewHref(view)} action="/library" className="flex flex-wrap items-end gap-2">
        <TextField label="Buscar" name="q" placeholder="Título ou autor" defaultValue={q} />
        <SelectField label="Status" name="status" defaultValue={status ?? ""} options={["", ...BOOK_STATUSES]}
          labels={{ "": "Todos", ...STATUS_LABELS }} />
        <SelectField label="Gênero" name="genre" defaultValue={genre} options={["", ...genres]} labels={{ "": "Todos" }} />
        <SelectField label="Formato" name="format" defaultValue={format ?? ""} options={["", ...BOOK_FORMATS]}
          labels={{ "": "Todos", ...FORMAT_LABELS }} />
        <input type="hidden" name="view" value={view} />
        <Button type="submit" variant="outline">Filtrar</Button>
        <Button asChild variant="ghost">
          <Link href={viewHref(view === "grid" ? "list" : "grid")}>{view === "grid" ? "Ver lista" : "Ver grade"}</Link>
        </Button>
      </form>

      {books.length === 0 && <p className="text-muted-foreground">A estante está vazia. Adicione o primeiro livro.</p>}
      {books.length > 0 && found.length === 0 && <p className="text-muted-foreground">Nenhum livro com esses filtros.</p>}

      {view === "grid" ? (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:grid-cols-6">
          {found.map((book) => (
            <li key={book.id}>
              <Link href={`/library/${book.id}`} className="block space-y-1 text-sm">
                <BookCover url={book.coverUrl} title={book.title} />
                <p className="font-medium">{book.title}</p>
                <p className="text-xs text-muted-foreground">{STATUS_LABELS[book.status]}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y">
          {found.map((book) => (
            <li key={book.id}>
              <Link href={`/library/${book.id}`} className="flex items-center gap-3 py-2 text-sm">
                <BookCover url={book.coverUrl} title={book.title} className="w-10 shrink-0" />
                <span className="flex-1">
                  <span className="block font-medium">{book.title}</span>
                  <span className="text-muted-foreground">{book.authors.join(", ")}</span>
                </span>
                <span className="text-right text-muted-foreground">
                  {STATUS_LABELS[book.status]} · {book.genre} · {FORMAT_LABELS[book.format]}
                  <span className="block">{book.currentPage} / {book.totalPages}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
