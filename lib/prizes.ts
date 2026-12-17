/** Prize tiers of a draw and the ticket checker that matches a number against them. */
import { hasFirstPrize, type Draw, type PrizeTierKey } from "./draws";

export interface PrizeTier {
  key: "1st" | PrizeTierKey;
  label: string;
  amount: string;
  tickets: string[];
}

const TIER_ORDER: ReadonlyArray<{ key: PrizeTier["key"]; label: string; fallbackAmount: string }> = [
  { key: "1st", label: "1st Prize", fallbackAmount: "" },
  { key: "consolation", label: "Consolation Prize", fallbackAmount: "" },
  { key: "2nd", label: "2nd Prize", fallbackAmount: "" },
  { key: "3rd", label: "3rd Prize", fallbackAmount: "" },
  { key: "4th", label: "4th Prize", fallbackAmount: "" },
  { key: "5th", label: "5th Prize", fallbackAmount: "" },
  { key: "6th", label: "6th Prize", fallbackAmount: "" },
  { key: "7th", label: "7th Prize", fallbackAmount: "" },
  { key: "8th", label: "8th Prize", fallbackAmount: "" },
  { key: "9th", label: "9th Prize", fallbackAmount: "" },
];

/** "1,00,00,000/-" → "₹1,00,00,000". Empty stays empty. */
export const formatAmount = (raw: string | undefined): string => {
  const clean = (raw ?? "").replace(/\/-|rs\.?|₹/gi, "").trim();
  return clean ? `₹${clean}` : "";
};

/** Every tier that has published numbers, in the order of the official result sheet. */
export const getPrizeTiers = (draw: Draw): PrizeTier[] =>
  TIER_ORDER.map(({ key, label, fallbackAmount }) => ({
    key,
    label,
    amount: formatAmount(draw.prizes?.amounts?.[key] ?? fallbackAmount),
    tickets:
      key === "1st"
        ? hasFirstPrize(draw)
          ? [draw.first.ticket ?? ""]
          : []
        : (draw.prizes?.[key] ?? []).filter((ticket) => Boolean(ticket?.trim())),
  })).filter(({ tickets }) => tickets.length > 0);

const compact = (value: string): string => value.toUpperCase().replace(/[^A-Z0-9]/g, "");
const digitsOf = (value: string): string => value.replace(/\D/g, "");

export interface TicketInput {
  /** Normalised input, e.g. "DN814011" or "4011". */
  value: string;
  digits: string;
  hasSeries: boolean;
  valid: boolean;
}

/** Accepts "DN 814011", "dn814011" or just the last 4–6 digits. */
export const parseTicketInput = (raw: string): TicketInput => {
  const value = compact(raw).slice(0, 10);
  const digits = digitsOf(value);
  const hasSeries = /^[A-Z]{1,3}\d{6}$/.test(value);
  return { value, digits, hasSeries, valid: hasSeries || /^\d{4,6}$/.test(value) };
};

export interface TicketMatch {
  draw: Draw;
  tier: PrizeTier;
  matchedTicket: string;
  /** True when only the digits matched a full-ticket prize, so the series still has to be compared. */
  seriesUnchecked: boolean;
}

/**
 * A ticket's first series letter identifies its lottery (D… for Dhanalekshmi, K… for Karunya).
 * When the user typed a series, draws of other lotteries are skipped so a four-digit ending
 * from a different lottery is not reported as a win.
 */
const isSameLotterySeries = (input: TicketInput, draw: Draw): boolean => {
  const drawSeries = compact(draw.first?.ticket ?? "").match(/^[A-Z]/)?.[0];
  return !input.hasSeries || !drawSeries || drawSeries === input.value[0];
};

/** Finds every prize in `draws` that the ticket number wins (or may win). */
export const findTicketMatches = (input: TicketInput, draws: Draw[]): TicketMatch[] => {
  if (!input.valid) return [];
  return draws.filter((draw) => isSameLotterySeries(input, draw)).flatMap((draw) =>
    getPrizeTiers(draw).flatMap((tier) =>
      tier.tickets.flatMap((ticket): TicketMatch[] => {
        const entry = compact(ticket);
        const entryIsFull = /[A-Z]/.test(entry);
        if (entryIsFull) {
          if (input.hasSeries) {
            return entry === input.value ? [{ draw, tier, matchedTicket: ticket, seriesUnchecked: false }] : [];
          }
          // Digits only: a 6-digit number can be compared, the series cannot.
          return input.digits.length === 6 && digitsOf(entry) === input.digits
            ? [{ draw, tier, matchedTicket: ticket, seriesUnchecked: true }]
            : [];
        }
        // Lower tiers are published as the last four digits and apply to every series.
        return entry.length >= 3 && input.digits.endsWith(entry)
          ? [{ draw, tier, matchedTicket: ticket, seriesUnchecked: false }]
          : [];
      }),
    ),
  );
};
