"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { BookCandidate } from "@/lib/books-api/types";
import { BookForm } from "./book-form";
import { BookSearch } from "./book-search";

export function AddBookDialog({ knownIsbns }: { knownIsbns: string[] }) {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<{ book?: BookCandidate; version: number }>({ version: 0 });

  return (
    <Dialog open={open} onOpenChange={(next) => { setOpen(next); setPicked({ version: 0 }); }}>
      <DialogTrigger asChild>
        <Button><Plus /> Novo livro</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo livro</DialogTitle>
          <DialogDescription>
            A busca envia o termo à Open Library e ao Google Books. Revise os dados antes de salvar.
          </DialogDescription>
        </DialogHeader>
        <BookSearch onPick={(book) => setPicked((current) => ({ book, version: current.version + 1 }))} />
        {/* A new key refills the form with the picked result. */}
        <BookForm key={picked.version} candidate={picked.book} knownIsbns={knownIsbns} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
