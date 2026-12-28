"use client";

import { useState, useTransition, type FormEvent } from "react";
import { searchBooksAction } from "@/app/actions/book-search";
import { FormError } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BookCandidate } from "@/lib/books-api/types";
import { BookCover } from "./book-cover";

export function BookSearch({ onPick }: { onPick: (book: BookCandidate) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookCandidate[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const search = (event: FormEvent) => {
    event.preventDefault();
    startTransition(async () => {
      const result = await searchBooksAction(query);
      setError(result.ok ? null : result.error);
      setResults(result.ok ? result.books : null);
    });
  };

  return (
    <div className="space-y-2">
      <form onSubmit={search} className="flex gap-2">
        <Input aria-label="Buscar por título ou ISBN" placeholder="Título ou ISBN" value={query}
          onChange={(event) => setQuery(event.target.value)} />
        <Button type="submit" variant="outline" disabled={pending}>{pending ? "Buscando…" : "Buscar"}</Button>
      </form>
      <FormError error={error} />
      {results?.length === 0 && <p className="text-sm text-muted-foreground">Nada encontrado.</p>}
      <ul className="max-h-60 space-y-1 overflow-y-auto">
        {results?.map((book, index) => (
          <li key={index}>
            <button type="button" className="flex w-full cursor-pointer items-center gap-3 rounded-md border p-2 text-left text-sm hover:bg-muted"
              onClick={() => { onPick(book); setResults(null); }}>
              <BookCover url={book.coverUrl} title={book.title} className="w-10 shrink-0" />
              <span>
                {book.title}
                <span className="block text-xs text-muted-foreground">
                  {[book.authors.join(", "), book.publishedYear, book.totalPages && `${book.totalPages} p.`].filter(Boolean).join(" · ")}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
