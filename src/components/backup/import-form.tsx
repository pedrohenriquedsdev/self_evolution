"use client";

import { useState, useTransition, type FormEvent } from "react";
import { importBackupAction, type ImportResult } from "@/app/actions/backup";
import { FormError, TextField } from "@/components/fields";
import { Button } from "@/components/ui/button";

export function ImportForm() {
  const [result, setResult] = useState<ImportResult | null>(null);
  const [pending, startTransition] = useTransition();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const next = await importBackupAction(data);
      setResult(next);
      if (next.ok) form.reset();
    });
  };

  return (
    <form onSubmit={submit} className="max-w-md space-y-3">
      <TextField label="Arquivo de backup (.json)" name="file" type="file" accept="application/json,.json" required />
      <TextField label="Digite SUBSTITUIR para confirmar" name="confirmation" autoComplete="off" required />
      <Button type="submit" variant="destructive" disabled={pending}>
        {pending ? "Importando…" : "Importar e substituir tudo"}
      </Button>
      {result?.ok && <p role="status" className="text-sm">Importação concluída. Cópia anterior: {result.copy}</p>}
      <FormError error={result && !result.ok ? result.error : null} />
    </form>
  );
}
