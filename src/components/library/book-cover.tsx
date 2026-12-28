import { BookOpen } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface Props {
  url: string | null;
  title: string;
  className?: string;
  /** Writes the title on the placeholder; only for covers large enough to read it. */
  showTitle?: boolean;
}

export function BookCover({ url, title, className, showTitle }: Props) {
  const box = cn("relative flex aspect-[2/3] items-center justify-center overflow-hidden rounded-md border bg-accent shadow-sm", className);
  return (
    <div className={box}>
      {url ? (
        // Covers come from any host the user pastes, so they skip the image optimizer.
        <Image src={url} alt={`Capa de ${title}`} fill unoptimized className="object-cover" />
      ) : showTitle ? (
        // Looks like a plain cloth binding; the title is already in the text below.
        <span aria-hidden className="absolute inset-0 flex items-center border-l-4 border-primary px-3 font-heading text-sm font-semibold">
          {title}
        </span>
      ) : (
        <BookOpen aria-hidden className="size-5 text-primary" />
      )}
    </div>
  );
}
