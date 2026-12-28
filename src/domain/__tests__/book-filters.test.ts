import { describe, expect, it } from "vitest";
import { filterBooks, filterHighlights } from "@/domain/book-filters";

const books = [
  { title: "Grande Sertão: Veredas", subtitle: null, authors: ["João Guimarães Rosa"], genre: "Romance", format: "PHYSICAL", status: "COMPLETED" },
  { title: "Hábitos Atômicos", subtitle: "Pequenas mudanças", authors: ["James Clear"], genre: "Produtividade", format: "EBOOK", status: "READING" },
] as const;
const titles = (filters: Parameters<typeof filterBooks>[1]) => filterBooks([...books], filters).map((book) => book.title);

describe("book filters", () => {
  it("sem filtros devolve tudo", () => {
    expect(titles({})).toHaveLength(2);
  });

  it("combina status, gênero e formato", () => {
    expect(titles({ status: "READING", format: "EBOOK", genre: "Produtividade" })).toEqual(["Hábitos Atômicos"]);
    expect(titles({ status: "READING", format: "PHYSICAL" })).toEqual([]);
  });

  it("busca em título, subtítulo e autor, sem ligar para acentos e caixa", () => {
    expect(titles({ query: "sertao" })).toEqual(["Grande Sertão: Veredas"]);
    expect(titles({ query: "MUDANCAS" })).toEqual(["Hábitos Atômicos"]);
    expect(titles({ query: "guimaraes" })).toEqual(["Grande Sertão: Veredas"]);
  });

  it("busca citações por texto, pensamento, capítulo e tag", () => {
    const highlights = [
      { quote: "Olhos de ressaca", personalThought: null, chapter: "XXXII", tags: ["personagem"] },
      { quote: "Sistemas", personalThought: "Método importa", chapter: null, tags: [] },
    ];
    for (const query of ["ressaca", "xxxii", "personagem"]) {
      expect(filterHighlights(highlights, query)).toEqual([highlights[0]]);
    }
    expect(filterHighlights(highlights, "metodo")).toEqual([highlights[1]]);
    expect(filterHighlights(highlights, "  ")).toHaveLength(2);
  });
});
