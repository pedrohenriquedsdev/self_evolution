/** Metadata found online. Everything is reviewed by the user before saving. */
export interface BookCandidate {
  title: string;
  subtitle: string | null;
  authors: string[];
  publisher: string | null;
  publishedYear: number | null;
  isbn: string | null;
  totalPages: number | null;
  genre: string | null;
  coverUrl: string | null;
}

export type FetchFn = (url: string, init?: RequestInit) => Promise<Response>;

export async function getJson(url: string, fetchFn: FetchFn): Promise<unknown> {
  const response = await fetchFn(url, { signal: AbortSignal.timeout(8000), cache: "no-store" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
