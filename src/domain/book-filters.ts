import type { BookStatus } from "./types";

export interface BookFilters {
  status?: BookStatus;
  genre?: string;
  format?: string;
  query?: string;
}

interface FilterableBook {
  title: string;
  subtitle: string | null;
  authors: readonly string[];
  genre: string;
  format: string;
  status: BookStatus;
}

interface SearchableHighlight {
  quote: string;
  personalThought: string | null;
  chapter: string | null;
  tags: readonly string[];
}

const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

const matches = (query: string, fields: (string | null)[]) => fold(fields.join(" ")).includes(fold(query));

export function filterBooks<T extends FilterableBook>(books: T[], { status, genre, format, query = "" }: BookFilters): T[] {
  return books.filter(
    (book) =>
      (!status || book.status === status) &&
      (!genre || book.genre === genre) &&
      (!format || book.format === format) &&
      matches(query, [book.title, book.subtitle, ...book.authors]),
  );
}

export function filterHighlights<T extends SearchableHighlight>(highlights: T[], query: string): T[] {
  return highlights.filter((highlight) =>
    matches(query, [highlight.quote, highlight.personalThought, highlight.chapter, ...highlight.tags]),
  );
}
