/**
 * Comparing one typed ticket number with one published winning number.
 * Dependency-free: used by the server-side ticket checker and by the in-page number finder.
 */

export const compactTicket = (value: string): string => value.toUpperCase().replace(/[^A-Z0-9]/g, "");
export const digitsOf = (value: string): string => value.replace(/\D/g, "");

export interface TicketInput {
  /** Normalised input, e.g. "DN814011" or "4011". */
  value: string;
  digits: string;
  hasSeries: boolean;
  valid: boolean;
}

/** Accepts "DN 814011", "dn814011" or just the last 4–6 digits. */
export const parseTicketInput = (raw: string): TicketInput => {
  const value = compactTicket(raw).slice(0, 10);
  const digits = digitsOf(value);
  const hasSeries = /^[A-Z]{1,3}\d{6}$/.test(value);
  return { value, digits, hasSeries, valid: hasSeries || /^\d{4,6}$/.test(value) };
};

export interface EntryMatch {
  /** True when only the digits matched a full-ticket prize, so the series still has to be compared. */
  seriesUnchecked: boolean;
}

/** Whether the typed number wins (or may win) the published number `ticket`; null when it does not. */
export const matchTicketEntry = (input: TicketInput, ticket: string): EntryMatch | null => {
  if (!input.valid) return null;
  const entry = compactTicket(ticket);
  const entryIsFull = /[A-Z]/.test(entry);
  if (entryIsFull) {
    if (input.hasSeries) return entry === input.value ? { seriesUnchecked: false } : null;
    // Digits only: a 6-digit number can be compared, the series cannot.
    return input.digits.length === 6 && digitsOf(entry) === input.digits ? { seriesUnchecked: true } : null;
  }
  // Lower tiers are published as the last four digits and apply to every series.
  return entry.length >= 3 && input.digits.endsWith(entry) ? { seriesUnchecked: false } : null;
};
