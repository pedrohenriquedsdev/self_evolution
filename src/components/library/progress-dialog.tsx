"use client";

import { useState, type FormEvent } from "react";
import { recordProgressAction } from "@/app/actions/reading";
import { FormError, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";

interface Props {
  book: { id: string; title: string; currentPage: number; totalPages: number };
}

function ProgressForm({ book, onSaved }: Props & { onSaved: () => void }) {
  const { run, pending, error } = useAction();
  const [page, setPage] = useState(String(book.currentPage));
  const [minutes, setMinutes] = useState("");
  const [notes, setNotes] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    run(
      () => recordProgressAction({
        bookId: book.id,
        newPage: Number(page),
        durationMinutes: minutes ? Number(minutes) : null,
        notes: notes.trim() || null,
      }),
      onSaved,
    );
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <TextField label="Página em que parou" type="number" min={0} max={book.totalPages} required value={page}
        onChange={(event) => setPage(event.target.value)} />
      <TextField label="Minutos (opcional)" type="number" min={1} value={minutes}
        onChange={(event) => setMinutes(event.target.value)} />
      <TextField label="Anotações (opcional)" value={notes} onChange={(event) => setNotes(event.target.value)} />
      <FormError error={error} />
      <Button type="submit" disabled={pending}>{pending ? "Salvando…" : "Salvar"}</Button>
    </form>
  );
}

export function ProgressDialog({ book }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">+ Atualizar Página</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{book.title}</DialogTitle>
          <DialogDescription>
            Página {book.currentPage} de {book.totalPages}. Um número menor só corrige o marcador.
          </DialogDescription>
        </DialogHeader>
        <ProgressForm book={book} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
