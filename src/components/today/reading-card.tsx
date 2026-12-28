import Link from "next/link";
import { BookCover } from "@/components/library/book-cover";
import { ProgressDialog } from "@/components/library/progress-dialog";
import { Progress } from "@/components/ui/progress";
import { calculateDailyPageTarget } from "@/domain/pacing";
import type { BookProgress } from "@/domain/types";

type ReadingBook = BookProgress & { id: string; title: string; coverUrl: string | null };

export function ReadingCard({ books, today }: { books: ReadingBook[]; today: string }) {
  const reading = books.filter((book) => book.status === "READING");

  return (
    <aside className="surface space-y-5 p-5">
      <h2 className="text-lg font-semibold">Lendo agora</h2>
      {reading.length === 0 && <p className="text-sm text-muted-foreground">Nenhum livro em leitura.</p>}
      {reading.map((book) => {
        const target = calculateDailyPageTarget(book, today);
        return (
          <div key={book.id} className="space-y-3">
            <div className="flex gap-3">
              <BookCover url={book.coverUrl} title={book.title} className="w-14 shrink-0 self-start" />
              <div className="min-w-0 flex-1 space-y-2">
                <Link href={`/library/${book.id}`} className="block leading-snug font-medium hover:text-primary">{book.title}</Link>
                <Progress value={(book.currentPage / book.totalPages) * 100} aria-label={`Progresso de ${book.title}`} className="h-1.5" />
                <p className="text-xs text-muted-foreground tabular-nums">
                  Página {book.currentPage} de {book.totalPages}
                </p>
              </div>
            </div>
            {target !== null && target > 0 && (
              <p className="rounded-lg bg-accent px-3 py-2 text-sm">
                Faltam {target} páginas/dia para terminar {book.title} no prazo
              </p>
            )}
            <ProgressDialog book={book} />
          </div>
        );
      })}
    </aside>
  );
}
