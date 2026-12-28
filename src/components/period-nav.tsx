import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PeriodNav({ previous, current, next }: { previous: string; current: string; next: string }) {
  return (
    <nav aria-label="Período" className="flex gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href={previous}><ChevronLeft /> Anterior</Link>
      </Button>
      <Button asChild variant="outline" size="sm">
        <Link href={current}>Atual</Link>
      </Button>
      <Button asChild variant="outline" size="sm">
        <Link href={next}>Próxima <ChevronRight /></Link>
      </Button>
    </nav>
  );
}
