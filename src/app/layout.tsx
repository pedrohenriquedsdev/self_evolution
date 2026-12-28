import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Hábitos & Biblioteca",
};

const LINKS = [
  { href: "/", label: "Hoje" },
  { href: "/week", label: "Semana" },
  { href: "/month", label: "Mês" },
  { href: "/year", label: "Ano" },
  { href: "/habits", label: "Hábitos" },
  { href: "/library", label: "Biblioteca" },
  { href: "/backup", label: "Backup" },
] as const;

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" className={cn("font-sans", geist.variable)}>
      <body>
        <nav className="border-b">
          <ul className="mx-auto flex max-w-5xl gap-4 px-4 py-3 text-sm">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
