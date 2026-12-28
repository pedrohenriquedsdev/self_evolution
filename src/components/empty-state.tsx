import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <div className="space-y-4 rounded-xl border border-dashed px-6 py-10 text-center">
      <p className="text-muted-foreground">{message}</p>
      {children}
    </div>
  );
}

export function NoHabits() {
  return (
    <EmptyState message="Nenhum hábito por aqui ainda.">
      <Button asChild>
        <Link href="/habits?new=1">Criar primeiro hábito</Link>
      </Button>
    </EmptyState>
  );
}
