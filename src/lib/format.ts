/** Formats a YYYY-MM-DD string in pt-BR. UTC on both ends, so the day never shifts. */
export function formatDate(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("pt-BR", { ...options, timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

/** "1 dia", "2 dias". Only for words whose plural just adds an "s". */
export function formatCount(count: number, word: string): string {
  return `${count} ${count === 1 ? word : `${word}s`}`;
}
