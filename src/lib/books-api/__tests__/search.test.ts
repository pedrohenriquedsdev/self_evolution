import { describe, expect, it } from "vitest";
import { searchBooks } from "@/lib/books-api/search";

const openLibrary = {
  docs: [
    { title: "Dom Casmurro", author_name: ["Machado de Assis"], first_publish_year: 1899, isbn: ["8535910662", "9788535910667"], cover_i: 123 },
    { author_name: ["sem título"] },
  ],
};
const google = {
  items: [
    {
      volumeInfo: {
        title: "Dom Casmurro", authors: ["Machado de Assis"], publisher: "Companhia", publishedDate: "2016-05-01",
        pageCount: 400, categories: ["Fiction"], imageLinks: { thumbnail: "http://books.google.com/x.jpg" },
        industryIdentifiers: [{ type: "ISBN_13", identifier: "9788535910667" }],
      },
    },
    { volumeInfo: { title: "Outro livro", pageCount: 0 } },
  ],
};

const fake = (responses: { open?: unknown; google?: unknown }, seen: string[] = []) =>
  async (url: string | URL | Request) => {
    seen.push(String(url));
    const body = String(url).includes("openlibrary") ? responses.open : responses.google;
    return body === undefined ? new Response("", { status: 500 }) : Response.json(body);
  };

describe("searchBooks", () => {
  it("usa Open Library primeiro e completa o que falta com o Google Books", async () => {
    const results = await searchBooks("dom casmurro", { fetchFn: fake({ open: openLibrary, google }) });
    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({
      title: "Dom Casmurro", subtitle: null, authors: ["Machado de Assis"], publisher: "Companhia",
      publishedYear: 1899, isbn: "9788535910667", totalPages: 400, genre: "Fiction",
      coverUrl: "https://covers.openlibrary.org/b/id/123-M.jpg",
    });
    expect(results[1]).toMatchObject({ title: "Outro livro", totalPages: null, coverUrl: null });
  });

  it("busca por título não adota o ISBN de uma edição qualquer da Open Library", async () => {
    const [first] = await searchBooks("dom", { fetchFn: fake({ open: openLibrary }) });
    expect(first?.isbn).toBeNull();
  });

  it("converte capa do Google para https", async () => {
    const [first] = await searchBooks("dom", { fetchFn: fake({ open: { docs: [] }, google }) });
    expect(first?.coverUrl).toBe("https://books.google.com/x.jpg");
  });

  it("busca por ISBN quando o termo é um ISBN", async () => {
    const seen: string[] = [];
    await searchBooks("978-85-359-1066-7", { fetchFn: fake({ open: openLibrary, google }, seen) });
    expect(seen.every((url) => url.includes("isbn%3A9788535910667"))).toBe(true);
  });

  it("segue com um serviço fora do ar e falha só se os dois caírem", async () => {
    expect(await searchBooks("dom", { fetchFn: fake({ google }) })).toHaveLength(2);
    await expect(searchBooks("dom", { fetchFn: fake({}) })).rejects.toThrow("indisponível");
  });
});
