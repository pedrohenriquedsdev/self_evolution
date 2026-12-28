"use client";

import { Trash2 } from "lucide-react";
import { deleteSessionAction } from "@/app/actions/reading";
import { FormError } from "@/components/fields";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-action";
import { formatCount, formatDate } from "@/lib/format";

interface Session {
  id: string;
  date: string;
  startPage: number;
  endPage: number;
  pagesRead: number;
  durationMinutes: number | null;
  notes: string | null;
}

/** `sessions` come newest first; only the first one can be removed. */
export function SessionTimeline({ sessions }: { sessions: Session[] }) {
  const { run, pending, error } = useAction();

  const remove = (session: Session) => {
    if (!window.confirm(`Excluir a última sessão? O livro volta para a página ${session.startPage} ou anterior.`)) return;
    run(() => deleteSessionAction(session.id));
  };

  return (
    <section className="surface space-y-3 p-5">
      <h2 className="text-lg font-semibold">Sessões de leitura</h2>
      <FormError error={error} />
      {sessions.length === 0 && <p className="text-muted-foreground">Nenhuma sessão ainda.</p>}
      <ol className="max-h-96 space-y-3 overflow-y-auto border-l pl-4">
        {sessions.map((session, index) => (
          <li key={session.id} className="flex items-start justify-between gap-3 text-sm">
            <div>
              <p className="font-medium">{formatDate(session.date, { day: "numeric", month: "long", year: "numeric" })}</p>
              <p className="text-muted-foreground">
                {formatCount(session.pagesRead, "página")} ({session.startPage} a {session.endPage})
                {session.durationMinutes !== null && ` · ${session.durationMinutes} min`}
              </p>
              {session.notes && <p>{session.notes}</p>}
            </div>
            {index === 0 && (
              <Button variant="ghost" size="icon-sm" aria-label="Excluir última sessão" disabled={pending} onClick={() => remove(session)}>
                <Trash2 />
              </Button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
