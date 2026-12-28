"use client";

import { useState, type FormEvent } from "react";
import { createBookAction, updateBookAction } from "@/app/actions/books";
import { FormError, SelectField, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { normalizeIsbn } from "@/domain/isbn";
import { useAction } from "@/hooks/use-action";
import type { BookCandidate } from "@/lib/books-api/types";
import { BOOK_FORMATS, BOOK_STATUSES } from "@/lib/validation/enums";
import type { BookUpdate } from "@/lib/validation/book";
import { FORMAT_LABELS, STATUS_LABELS } from "./labels";

interface Props {
  /** Present when editing an existing book. */
  book?: BookUpdate & { id: string };
  /** Metadata picked from the online search, for a new book. */
  candidate?: BookCandidate;
  knownIsbns?: string[];
  onSaved: () => void;
}

export function BookForm({ book, candidate, knownIsbns = [], onSaved }: Props) {
  const source = book ?? candidate;
  const { run, pending, error } = useAction();
  const [form, setForm] = useState({
    title: source?.title ?? "",
    subtitle: source?.subtitle ?? "",
    authors: source?.authors.join("; ") ?? "",
    publisher: source?.publisher ?? "",
    publishedYear: String(source?.publishedYear ?? ""),
    isbn: source?.isbn ?? "",
    genre: source?.genre ?? "",
    coverUrl: source?.coverUrl ?? "",
    totalPages: String(source?.totalPages ?? ""),
    format: book?.format ?? "PHYSICAL",
    status: book?.status ?? "WANT_TO_READ",
    currentPage: "0",
    startedAt: book?.startedAt ?? "",
    finishedAt: book?.finishedAt ?? "",
    targetFinishDate: book?.targetFinishDate ?? "",
  });
  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (event: { target: { value: string } }) =>
      setForm((current) => ({ ...current, [key]: event.target.value })),
  });
  const isbn = normalizeIsbn(form.isbn);
  const duplicate = isbn !== null && knownIsbns.includes(isbn);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const text = (value: string) => value.trim() || null;
    const { currentPage, ...fields } = form;
    const input = {
      ...fields,
      subtitle: text(form.subtitle),
      authors: form.authors.split(";").map((author) => author.trim()).filter(Boolean),
      publisher: text(form.publisher),
      publishedYear: form.publishedYear ? Number(form.publishedYear) : null,
      isbn: text(form.isbn),
      coverUrl: text(form.coverUrl),
      totalPages: Number(form.totalPages),
      startedAt: text(form.startedAt),
      finishedAt: form.status === "COMPLETED" ? text(form.finishedAt) : null,
      targetFinishDate: text(form.targetFinishDate),
    };
    run(
      () => book
        ? updateBookAction({ id: book.id, book: input })
        : createBookAction({ ...input, currentPage: Number(currentPage) }),
      onSaved,
    );
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <TextField label="Título" required {...bind("title")} />
      <TextField label="Subtítulo" {...bind("subtitle")} />
      <TextField label="Autores (separados por ;)" {...bind("authors")} />
      <div className="grid grid-cols-2 gap-2">
        <TextField label="Editora" {...bind("publisher")} />
        <TextField label="Ano" type="number" {...bind("publishedYear")} />
        <TextField label="ISBN" {...bind("isbn")} />
        <TextField label="Gênero" required {...bind("genre")} />
        <TextField label="Total de páginas" type="number" min={1} required {...bind("totalPages")} />
        {!book && <TextField label="Página atual" type="number" min={0} {...bind("currentPage")} />}
        <SelectField label="Formato" options={BOOK_FORMATS} labels={FORMAT_LABELS} {...bind("format")} />
        <SelectField label="Status" options={BOOK_STATUSES} labels={STATUS_LABELS} {...bind("status")} />
        <TextField label="Início" type="date" {...bind("startedAt")} />
        {form.status === "COMPLETED" && <TextField label="Conclusão" type="date" {...bind("finishedAt")} />}
        <TextField label="Meta para terminar" type="date" {...bind("targetFinishDate")} />
      </div>
      <TextField label="URL da capa (https)" {...bind("coverUrl")} />
      {duplicate && <p role="status" className="text-sm text-amber-700">Já existe um livro com este ISBN na estante.</p>}
      <FormError error={error} />
      <Button type="submit" disabled={pending}>{pending ? "Salvando…" : "Salvar"}</Button>
    </form>
  );
}
