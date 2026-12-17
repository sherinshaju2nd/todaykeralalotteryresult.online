/** "KOZHIKODE" → "Kozhikode". */
export const titleCase = (value: string | undefined): string =>
  (value ?? "")
    .toLowerCase()
    .replace(/(^|[\s-])([a-z])/g, (_match, gap: string, letter: string) => `${gap}${letter.toUpperCase()}`)
    .trim();

export const plural = (count: number, word: string): string => `${count} ${word}${count === 1 ? "" : "s"}`;
