import { notFound } from "next/navigation";
import { connection } from "next/server";
import { BookActions } from "@/components/library/book-actions";
import { BookCover } from "@/components/library/book-cover";
import { HighlightBank } from "@/components/library/highlight-bank";
import { FORMAT_LABELS, STATUS_LABELS } from "@/components/library/labels";
import { ProgressDialog } from "@/components/library/progress-dialog";
import { ReviewEditor } from "@/components/library/review-editor";
import { SessionTimeline } from "@/components/library/session-timeline";
import { Progress } from "@/components/ui/progress";
import { db } from "@/db";
import { getBook } from "@/db/queries/books";
import { listHighlights } from "@/db/queries/highlights";
import { listSessions } from "@/db/queries/sessions";

export default async function BookPage({ params }: PageProps<"/library/[id]">) {
  await connection();
  const { id } = await params;
  const book = await getBook(db, id);
  if (!book) notFound();
  const [sessions, highlights] = await Promise.all([listSessions(db, id), listHighlights(db, id)]);

  return (
    <>
      <header className="surface flex flex-col gap-6 p-5 sm:flex-row">
        <BookCover url={book.coverUrl} title={book.title} showTitle className="w-36 shrink-0 self-start" />
        <div className="flex-1 space-y-2">
          <h1 className="text-3xl font-semibold">{book.title}</h1>
          {book.subtitle && <p className="text-muted-foreground">{book.subtitle}</p>}
          <p className="text-sm">{book.authors.join(", ")}</p>
          <p className="text-sm text-muted-foreground">
            {[STATUS_LABELS[book.status], FORMAT_LABELS[book.format], book.genre, book.publisher, book.publishedYear,
              book.isbn && `ISBN ${book.isbn}`].filter(Boolean).join(" · ")}
          </p>
          <Progress value={(book.currentPage / book.totalPages) * 100} aria-label="Progresso de leitura" className="h-2" />
          <p className="text-sm">Página {book.currentPage} de {book.totalPages}</p>
          <div className="flex flex-wrap items-start gap-2">
            <ProgressDialog book={book} />
            <BookActions book={book} />
          </div>
        </div>
      </header>
      <ReviewEditor bookId={book.id} rating={book.rating} review={book.review} />
      <HighlightBank bookId={book.id} highlights={highlights} />
      <SessionTimeline sessions={sessions} />
    </>
  );
}
