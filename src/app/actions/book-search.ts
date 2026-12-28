"use server";

import { z } from "zod";
import { searchBooks } from "@/lib/books-api/search";
import type { BookCandidate } from "@/lib/books-api/types";

export type SearchResult = { ok: true; books: BookCandidate[] } | { ok: false; error: string };

export async function searchBooksAction(input: unknown): Promise<SearchResult> {
  const query = z.string().trim().min(2).max(200).safeParse(input);
  if (!query.success) return { ok: false, error: "Digite ao menos 2 caracteres." };

  try {
    const books = await searchBooks(query.data, { googleApiKey: process.env.GOOGLE_BOOKS_API_KEY || undefined });
    return { ok: true, books };
  } catch {
    return { ok: false, error: "Busca de livros indisponível no momento. Preencha manualmente." };
  }
}
