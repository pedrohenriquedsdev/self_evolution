"use client";

import { useState, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import { saveReviewAction } from "@/app/actions/books";
import { Field, FormError, SelectField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";

const MARKDOWN =
  "space-y-2 text-sm [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:text-lg [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_a]:underline";

interface Props {
  bookId: string;
  rating: number | null;
  review: string | null;
}

export function ReviewEditor({ bookId, rating, review }: Props) {
  const [draft, setDraft] = useState<{ rating: string; review: string } | null>(null);
  const { run, pending, error } = useAction();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!draft) return;
    run(
      () => saveReviewAction({
        bookId,
        rating: draft.rating ? Number(draft.rating) : null,
        review: draft.review.trim() || null,
      }),
      () => setDraft(null),
    );
  };

  return (
    <section className="surface space-y-3 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Resenha</h2>
        {!draft && (
          <Button variant="outline" size="sm" onClick={() => setDraft({ rating: String(rating ?? ""), review: review ?? "" })}>
            {review || rating ? "Editar resenha" : "Escrever resenha"}
          </Button>
        )}
      </div>
      {draft ? (
        <form onSubmit={submit} className="space-y-3">
          <SelectField label="Nota" options={["", "1", "2", "3", "4", "5"]} labels={{ "": "Sem nota" }} value={draft.rating}
            onChange={(event) => setDraft({ ...draft, rating: event.target.value })} />
          <Field label="Texto (Markdown)">
            <Textarea rows={8} value={draft.review} onChange={(event) => setDraft({ ...draft, review: event.target.value })} />
          </Field>
          <FormError error={error} />
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>Salvar resenha</Button>
            <Button type="button" variant="ghost" onClick={() => setDraft(null)}>Cancelar</Button>
          </div>
        </form>
      ) : (
        <>
          {rating !== null && <p aria-label={`Nota ${rating} de 5`}>{"★".repeat(rating)}{"☆".repeat(5 - rating)}</p>}
          {review ? (
            <div className={MARKDOWN}><ReactMarkdown>{review}</ReactMarkdown></div>
          ) : (
            <p className="text-muted-foreground">Sem resenha.</p>
          )}
        </>
      )}
    </section>
  );
}
