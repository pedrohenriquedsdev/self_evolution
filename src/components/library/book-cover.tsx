import { BookOpen } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export function BookCover({ url, title, className }: { url: string | null; title: string; className?: string }) {
  const box = cn("relative flex aspect-[2/3] items-center justify-center overflow-hidden rounded-md bg-muted", className);
  return (
    <div className={box}>
      {url ? (
        // Covers come from any host the user pastes, so they skip the image optimizer.
        <Image src={url} alt={`Capa de ${title}`} fill unoptimized className="object-cover" />
      ) : (
        <BookOpen aria-hidden className="size-6 text-muted-foreground" />
      )}
    </div>
  );
}
