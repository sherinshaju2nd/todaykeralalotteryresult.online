import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import TicketForm from "@/components/TicketForm";
import { getDrawTitle, getLatestDraws } from "@/lib/draws";
import { findTicketMatches, parseTicketInput } from "@/lib/prizes";
import { lotteryPath, pageMetadata, site } from "@/lib/site";
import { plural } from "@/lib/text";
import { formatDate } from "@/lib/time";

/** How many recent draws the checker compares against (about five weeks). */
const DRAWS_CHECKED = 36;

export const metadata = pageMetadata({
  title: "Check a Kerala lottery ticket number",
  description: `Enter a Kerala lottery ticket number on ${site.name} to compare it with the winning numbers of recent draws.`,
  path: "/check-ticket",
});

interface CheckPageProps {
  searchParams: Promise<{ n?: string | string[] }>;
}

const CheckTicketPage = async ({ searchParams }: CheckPageProps) => {
  const { n } = await searchParams;
  const raw = (Array.isArray(n) ? n[0] : n)?.slice(0, 20) ?? "";
  const input = parseTicketInput(raw);
  const draws = raw && input.valid ? await getLatestDraws(DRAWS_CHECKED) : [];
  const matches = findTicketMatches(input, draws);

  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: site.nav.check, path: "/check-ticket" }]} />
      <header className="page-head">
        <h1>Check a ticket number</h1>
        <p className="lead">
          We compare your number with the last {DRAWS_CHECKED} draws. Enter the series and six digits to include the
          top prizes.
        </p>
      </header>
      <section className="panel">
        <TicketForm defaultValue={raw} />
      </section>

      {raw && !input.valid && (
        <p className="alert" role="alert">
          That does not look like a ticket number. Use two letters and six digits (DN 814011), or the last four digits.
        </p>
      )}

      {raw && input.valid && draws.length === 0 && (
        <p className="alert" role="alert">
          Results could not be loaded, so the ticket was not checked. Please try again in a moment.
        </p>
      )}

      {raw && input.valid && draws.length > 0 && (
        <section aria-live="polite" aria-labelledby="outcome-heading">
          <h2 id="outcome-heading">
            {matches.length > 0
              ? `${plural(matches.length, "possible prize")} for ${raw.toUpperCase()}`
              : `No prize found for ${raw.toUpperCase()}`}
          </h2>
          {matches.length === 0 ? (
            <p className="empty">
              This number is not among the winning numbers of the last {draws.length} draws
              {input.hasSeries ? "" : " (lower tiers only; add the series letters to check the top prizes)"}.
            </p>
          ) : (
            <ul className="match-list">
              {matches.map(({ draw, tier, matchedTicket, seriesUnchecked }) => (
                <li key={`${draw.lottery_code}-${draw.draw_date}-${tier.key}-${matchedTicket}`}>
                  <p className="match-prize">
                    {tier.label} {tier.amount}
                  </p>
                  <p>
                    <Link href={lotteryPath(draw.lottery_code, draw.draw_date)}>
                      {getDrawTitle(draw)} {draw.draw_code}, {formatDate(draw.draw_date)}
                    </Link>
                    : winning number {matchedTicket}
                  </p>
                  {seriesUnchecked && (
                    <p className="match-note">Only the digits were compared. This prize needs the series letters to match too.</p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="match-note">
            A match only counts if your ticket is for that lottery and that draw date. Confirm with the Gazette result
            before you claim.
          </p>
        </section>
      )}

      <section className="prose" aria-labelledby="how-heading">
        <h2 id="how-heading">How the Kerala lottery ticket check works</h2>
        <p>
          A Kerala lottery ticket number has a two-letter series and six digits, for example DN 814011. The 1st, 2nd
          and 3rd prizes and the consolation prize are won only by the exact ticket, so enter the series and all six
          digits to check them.
        </p>
        <p>
          From the 4th prize down, the result lists four-digit numbers. Any ticket of that lottery ending in those
          four digits wins, whatever its series. The checker compares your number with every prize tier of the last{" "}
          {DRAWS_CHECKED} draws and lists each possible prize with its draw date.
        </p>
      </section>
    </div>
  );
};

export default CheckTicketPage;
