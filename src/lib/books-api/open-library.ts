import { z } from "zod";
import { normalizeIsbn } from "../../domain/isbn";
import { getJson, type BookCandidate, type FetchFn } from "./types";

const schema = z.object({
  docs: z.array(
    z.object({
      title: z.string().optional(),
      subtitle: z.string().optional(),
      author_name: z.array(z.string()).optional(),
      publisher: z.array(z.string()).optional(),
      first_publish_year: z.number().int().optional(),
      cover_i: z.number().int().optional(),
      number_of_pages_median: z.number().int().optional(),
    }),
  ),
});

export async function searchOpenLibrary(query: string, fetchFn: FetchFn): Promise<BookCandidate[]> {
  const isbn = normalizeIsbn(query);
  const params = new URLSearchParams({
    q: isbn ? `isbn:${isbn}` : query,
    fields: "title,subtitle,author_name,publisher,first_publish_year,cover_i,number_of_pages_median",
    limit: "8",
  });
  const { docs } = schema.parse(await getJson(`https://openlibrary.org/search.json?${params}`, fetchFn));

  return docs.flatMap((doc) => {
    if (!doc.title) return [];
    return [{
      title: doc.title,
      subtitle: doc.subtitle ?? null,
      authors: doc.author_name ?? [],
      // A title search mixes every edition, so picking a publisher or ISBN would be a guess.
      publisher: isbn ? (doc.publisher?.[0] ?? null) : null,
      publishedYear: doc.first_publish_year ?? null,
      isbn,
      totalPages: doc.number_of_pages_median || null,
      genre: null,
      coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : null,
    }];
  });
}
