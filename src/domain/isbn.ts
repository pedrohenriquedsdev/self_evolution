/** Digits (and a final X) of a valid ISBN-10 or ISBN-13, or null. */
export function normalizeIsbn(input: string): string | null {
  const isbn = input.replace(/[\s-]/g, "").toUpperCase();
  const digits = [...isbn].map((char) => (char === "X" ? 10 : Number(char)));
  const weighted = (weight: (index: number) => number) =>
    digits.reduce((sum, digit, index) => sum + digit * weight(index), 0);

  if (/^\d{9}[\dX]$/.test(isbn)) return weighted((i) => 10 - i) % 11 === 0 ? isbn : null;
  if (/^\d{13}$/.test(isbn)) return weighted((i) => (i % 2 === 0 ? 1 : 3)) % 10 === 0 ? isbn : null;
  return null;
}
