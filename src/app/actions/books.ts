"use server";

import { z } from "zod";
import { db } from "@/db";
import { createBook, deleteBook, saveReview, updateBook } from "@/db/queries/books";
import { todayLocal } from "@/lib/date";
import { bookInputSchema, bookUpdateSchema, reviewSchema } from "@/lib/validation/book";
import { idSchema } from "@/lib/validation/common";
import { runAction, type ActionResult } from "./result";

export async function createBookAction(input: unknown): Promise<ActionResult> {
  return runAction(bookInputSchema, input, (book) => createBook(db, book, todayLocal()));
}

export async function updateBookAction(input: unknown): Promise<ActionResult> {
  const schema = z.object({ id: idSchema, book: bookUpdateSchema });
  return runAction(schema, input, ({ id, book }) => updateBook(db, id, book, todayLocal()));
}

export async function deleteBookAction(input: unknown): Promise<ActionResult> {
  return runAction(idSchema, input, (id) => deleteBook(db, id));
}

export async function saveReviewAction(input: unknown): Promise<ActionResult> {
  return runAction(reviewSchema, input, (review) => saveReview(db, review));
}
