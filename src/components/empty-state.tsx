import Link from "next/link";
import { Button } from "@/components/ui/button";

export function NoHabits() {
  return (
    <div className="space-y-3 rounded-lg border border-dashed p-8 text-center">
      <p className="text-muted-foreground">Nenhum hábito por aqui ainda.</p>
      <Button asChild>
        <Link href="/habits?new=1">Criar primeiro hábito</Link>
      </Button>
    </div>
  );
}
