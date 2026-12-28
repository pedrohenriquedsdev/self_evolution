import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PeriodNav({ previous, current, next }: { previous: string; current: string; next: string }) {
  return (
    <nav aria-label="Período" className="flex items-center gap-1 rounded-xl border bg-card p-1">
      <Button asChild variant="ghost" size="icon-sm">
        <Link href={previous} aria-label="Anterior"><ChevronLeft /></Link>
      </Button>
      <Button asChild variant="ghost" size="sm">
        <Link href={current}>Atual</Link>
      </Button>
      <Button asChild variant="ghost" size="icon-sm">
        <Link href={next} aria-label="Próxima"><ChevronRight /></Link>
      </Button>
    </nav>
  );
}
