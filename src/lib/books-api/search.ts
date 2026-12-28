import { searchGoogleBooks } from "./google-books";
import { searchOpenLibrary } from "./open-library";
import type { BookCandidate, FetchFn } from "./types";

interface Options {
  fetchFn?: FetchFn;
  googleApiKey?: string;
}

const sameBook = (a: BookCandidate, b: BookCandidate) =>
  (a.isbn !== null && a.isbn === b.isbn) ||
  (a.title.toLowerCase() === b.title.toLowerCase() &&
    a.authors[0]?.toLowerCase() === b.authors[0]?.toLowerCase());

/** Fills only what the first source left empty. */
function complete(base: BookCandidate, extra: BookCandidate): BookCandidate {
  return {
    title: base.title,
    subtitle: base.subtitle ?? extra.subtitle,
    authors: base.authors.length ? base.authors : extra.authors,
    publisher: base.publisher ?? extra.publisher,
    publishedYear: base.publishedYear ?? extra.publishedYear,
    isbn: base.isbn ?? extra.isbn,
    totalPages: base.totalPages ?? extra.totalPages,
    genre: base.genre ?? extra.genre,
    coverUrl: base.coverUrl ?? extra.coverUrl,
  };
}

/** Open Library first, Google Books as a complement. */
export async function searchBooks(query: string, { fetchFn = fetch, googleApiKey }: Options = {}): Promise<BookCandidate[]> {
  const [open, google] = await Promise.allSettled([
    searchOpenLibrary(query, fetchFn),
    searchGoogleBooks(query, fetchFn, googleApiKey),
  ]);
  if (open.status === "rejected" && google.status === "rejected") {
    throw new Error("Busca de livros indisponível no momento.");
  }

  const results = open.status === "fulfilled" ? open.value : [];
  for (const candidate of google.status === "fulfilled" ? google.value : []) {
    const index = results.findIndex((result) => sameBook(result, candidate));
    const match = results[index];
    if (match) results[index] = complete(match, candidate);
    else results.push(candidate);
  }
  return results;
}
