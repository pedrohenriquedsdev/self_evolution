"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { createHighlightAction, deleteHighlightAction, updateHighlightAction } from "@/app/actions/highlights";
import { Field, FormError, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { filterHighlights } from "@/domain/book-filters";
import { useAction } from "@/hooks/use-action";

interface Highlight {
  id: string;
  pageNumber: number | null;
  chapter: string | null;
  quote: string;
  personalThought: string | null;
  tags: string[];
}

function HighlightForm({ bookId, highlight, onDone }: { bookId: string; highlight?: Highlight; onDone: () => void }) {
  const { run, pending, error } = useAction();
  const [form, setForm] = useState({
    quote: highlight?.quote ?? "",
    pageNumber: String(highlight?.pageNumber ?? ""),
    chapter: highlight?.chapter ?? "",
    personalThought: highlight?.personalThought ?? "",
    tags: highlight?.tags.join(", ") ?? "",
  });
  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (event: { target: { value: string } }) =>
      setForm((current) => ({ ...current, [key]: event.target.value })),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const input = {
      bookId,
      quote: form.quote,
      pageNumber: form.pageNumber ? Number(form.pageNumber) : null,
      chapter: form.chapter.trim() || null,
      personalThought: form.personalThought.trim() || null,
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean),
    };
    run(
      () => highlight
        ? updateHighlightAction({ id: highlight.id, highlight: input })
        : createHighlightAction(input),
      onDone,
    );
  };

  return (
    <form onSubmit={submit} className="space-y-2 rounded-lg border p-3">
      <Field label="Citação"><Textarea required {...bind("quote")} /></Field>
      <div className="grid grid-cols-2 gap-2">
        <TextField label="Página" type="number" min={1} {...bind("pageNumber")} />
        <TextField label="Capítulo" {...bind("chapter")} />
      </div>
      <Field label="Pensamento"><Textarea {...bind("personalThought")} /></Field>
      <TextField label="Tags (separadas por vírgula)" {...bind("tags")} />
      <FormError error={error} />
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>Salvar citação</Button>
        <Button type="button" variant="ghost" onClick={onDone}>Cancelar</Button>
      </div>
    </form>
  );
}

export function HighlightBank({ bookId, highlights }: { bookId: string; highlights: Highlight[] }) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const { run, pending, error } = useAction();
  const found = filterHighlights(highlights, query);

  return (
    <section className="surface space-y-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Citações</h2>
        <Button variant="outline" size="sm" onClick={() => setEditing("new")}>Nova citação</Button>
      </div>
      {editing === "new" && <HighlightForm bookId={bookId} onDone={() => setEditing(null)} />}
      {highlights.length > 0 && (
        <Input aria-label="Pesquisar citações" placeholder="Pesquisar citações e tags" value={query}
          onChange={(event) => setQuery(event.target.value)} />
      )}
      <FormError error={error} />
      {found.length === 0 && <p className="text-muted-foreground">Nenhuma citação.</p>}
      <ul className="space-y-3">
        {found.map((highlight) =>
          editing === highlight.id ? (
            <li key={highlight.id}>
              <HighlightForm bookId={bookId} highlight={highlight} onDone={() => setEditing(null)} />
            </li>
          ) : (
            <li key={highlight.id} className="space-y-1 rounded-lg border p-3 text-sm">
              <blockquote className="italic">“{highlight.quote}”</blockquote>
              {highlight.personalThought && <p>{highlight.personalThought}</p>}
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex-1">
                  {[
                    highlight.pageNumber && `p. ${highlight.pageNumber}`,
                    highlight.chapter && `cap. ${highlight.chapter}`,
                    ...highlight.tags.map((tag) => `#${tag}`),
                  ].filter(Boolean).join(" · ")}
                </span>
                <Button variant="ghost" size="icon-sm" aria-label="Editar citação" onClick={() => setEditing(highlight.id)}>
                  <Pencil />
                </Button>
                <Button variant="ghost" size="icon-sm" aria-label="Excluir citação" disabled={pending}
                  onClick={() => window.confirm("Excluir esta citação?") && run(() => deleteHighlightAction(highlight.id))}>
                  <Trash2 />
                </Button>
              </div>
            </li>
          ),
        )}
      </ul>
    </section>
  );
}
