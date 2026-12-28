"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteBookAction } from "@/app/actions/books";
import { FormError } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAction } from "@/hooks/use-action";
import type { BookUpdate } from "@/lib/validation/book";
import { BookForm } from "./book-form";

export function BookActions({ book }: { book: BookUpdate & { id: string } }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const { run, pending, error } = useAction();

  const remove = () => {
    if (!window.confirm(`Excluir "${book.title}"? Não dá para desfazer.`)) return;
    run(() => deleteBookAction(book.id), () => router.push("/library"));
  };

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Editar</Button>
        <Button variant="destructive" size="sm" disabled={pending} onClick={remove}>Excluir</Button>
      </div>
      <FormError error={error} />
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar livro</DialogTitle>
            <DialogDescription>A página atual muda só por Atualizar Página.</DialogDescription>
          </DialogHeader>
          <BookForm book={book} onSaved={() => setEditing(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
