import { z } from "zod";
import { normalizeIsbn } from "../../domain/isbn";
import { getJson, type BookCandidate, type FetchFn } from "./types";

const schema = z.object({
  items: z
    .array(
      z.object({
        volumeInfo: z.object({
          title: z.string().optional(),
          subtitle: z.string().optional(),
          authors: z.array(z.string()).optional(),
          publisher: z.string().optional(),
          publishedDate: z.string().optional(),
          pageCount: z.number().int().optional(),
          categories: z.array(z.string()).optional(),
          imageLinks: z.object({ thumbnail: z.string().optional() }).optional(),
          industryIdentifiers: z.array(z.object({ type: z.string(), identifier: z.string() })).optional(),
        }),
      }),
    )
    .default([]),
});

export async function searchGoogleBooks(query: string, fetchFn: FetchFn, apiKey?: string): Promise<BookCandidate[]> {
  const isbn = normalizeIsbn(query);
  const params = new URLSearchParams({ q: isbn ? `isbn:${isbn}` : query, maxResults: "8" });
  if (apiKey) params.set("key", apiKey);
  const { items } = schema.parse(await getJson(`https://www.googleapis.com/books/v1/volumes?${params}`, fetchFn));

  return items.flatMap(({ volumeInfo: info }) => {
    if (!info.title) return [];
    const isbns = (info.industryIdentifiers ?? []).flatMap((id) => normalizeIsbn(id.identifier) ?? []);
    const year = Number(info.publishedDate?.slice(0, 4));
    return [{
      title: info.title,
      subtitle: info.subtitle ?? null,
      authors: info.authors ?? [],
      publisher: info.publisher ?? null,
      publishedYear: Number.isInteger(year) && year > 0 ? year : null,
      isbn: isbn ?? isbns.find((value) => value.length === 13) ?? isbns[0] ?? null,
      totalPages: info.pageCount || null,
      genre: info.categories?.[0] ?? null,
      coverUrl: info.imageLinks?.thumbnail?.replace(/^http:/, "https:") ?? null,
    }];
  });
}
