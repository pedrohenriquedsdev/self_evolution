import type { Metadata } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { AppNav } from "@/components/app-nav";
import { cn } from "@/lib/utils";
import "./globals.css";

const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "Hábitos & Biblioteca",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="pt-BR" className={cn("font-sans", body.variable, display.variable)}>
      <body>
        <AppNav />
        <div className="md:pl-56">
          <main className="mx-auto max-w-5xl space-y-6 px-4 pt-6 pb-28 md:px-8 md:pt-10 md:pb-12">{children}</main>
        </div>
      </body>
    </html>
  );
}
