"use client";

import { CalendarDays, CalendarRange, ChartColumn, DatabaseBackup, Library, ListChecks, SunMedium } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Hoje", Icon: SunMedium },
  { href: "/week", label: "Semana", Icon: CalendarRange },
  { href: "/month", label: "Mês", Icon: CalendarDays },
  { href: "/year", label: "Ano", Icon: ChartColumn },
  { href: "/habits", label: "Hábitos", Icon: ListChecks },
  { href: "/library", label: "Biblioteca", Icon: Library },
  { href: "/backup", label: "Backup", Icon: DatabaseBackup },
] as const;

/** Sidebar on wide screens, bottom bar on phones. */
export function AppNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card md:inset-y-0 md:right-auto md:w-56 md:border-t-0 md:border-r">
      <p className="hidden px-6 pt-8 pb-6 font-heading text-lg leading-tight font-semibold md:block">
        Hábitos &amp;<br />Biblioteca
      </p>
      <ul className="flex justify-between px-1 py-1 md:flex-col md:gap-1 md:px-3 md:py-0">
        {LINKS.map(({ href, label, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href} className="min-w-0 flex-1 md:flex-none">
              <Link href={href} aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[0.625rem] transition-colors md:flex-row md:gap-3 md:px-3 md:py-2 md:text-sm",
                  active ? "bg-accent font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}>
                <Icon aria-hidden className="size-5 md:size-4" />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
