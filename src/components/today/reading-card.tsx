import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { calculateDailyPageTarget } from "@/domain/pacing";
import type { BookProgress } from "@/domain/types";

export function ReadingCard({ books, today }: { books: (BookProgress & { id: string; title: string })[]; today: string }) {
  const reading = books.filter((book) => book.status === "READING");

  return (
    <Card>
      <CardHeader>
        <CardTitle>Lendo agora</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {reading.length === 0 && <p className="text-muted-foreground">Nenhum livro em leitura.</p>}
        {reading.map((book) => {
          const target = calculateDailyPageTarget(book, today);
          return (
            <div key={book.id} className="space-y-1">
              <p className="font-medium">{book.title}</p>
              <Progress value={(book.currentPage / book.totalPages) * 100} aria-label={`Progresso de ${book.title}`} />
              <p className="text-xs text-muted-foreground">
                Página {book.currentPage} de {book.totalPages}
              </p>
              {target !== null && target > 0 && (
                <p className="text-sm">
                  Faltam {target} páginas/dia para terminar {book.title} no prazo
                </p>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
