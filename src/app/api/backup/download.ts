import { todayLocal } from "@/lib/date";

export function download(body: string | Uint8Array<ArrayBuffer>, name: string, extension: string, type: string) {
  return new Response(body, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `attachment; filename="${name}-${todayLocal()}.${extension}"`,
      "Cache-Control": "no-store",
    },
  });
}
