import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "@/components/Link";
import TicketForm from "@/components/TicketForm";
import { getDrawTitle, getLatestDraws } from "@/lib/draws";
import { formatDate } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t, tCount } from "@/lib/i18n/t";
import { findTicketMatches, parseTicketInput } from "@/lib/prizes";
import { lotteryPath, pageMetadata, site } from "@/lib/site";

/** How many recent draws the checker compares against (about five weeks). */
const DRAWS_CHECKED = 36;

interface CheckPageProps {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ n?: string | string[] }>;
}

export const generateMetadata = async ({ params }: CheckPageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({
    title: t("Check a Kerala lottery ticket number"),
    description: t("Enter a Kerala lottery ticket number on {site} to compare it with the winning numbers of recent draws.", {
      site: site.name,
    }),
    path: "/check-ticket",
  });
};

const CheckTicketPage = async ({ params, searchParams }: CheckPageProps) => {
  await initLocale(params);
  const { n } = await searchParams;
  const raw = (Array.isArray(n) ? n[0] : n)?.slice(0, 20) ?? "";
  const input = parseTicketInput(raw);
  const draws = raw && input.valid ? await getLatestDraws(DRAWS_CHECKED) : [];
  const matches = findTicketMatches(input, draws);
  const number = raw.toUpperCase();

  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t(site.nav.check), path: "/check-ticket" }]} />
      <header className="page-head">
        <h1>{t("Check a ticket number")}</h1>
        <p className="lead">
          {t("We compare your number with the last {count} draws. Enter the series and six digits to include the top prizes.", {
            count: DRAWS_CHECKED,
          })}
        </p>
      </header>
      <section className="panel">
        <TicketForm defaultValue={raw} />
      </section>

      {raw && !input.valid && (
        <p className="alert" role="alert">
          {t("That does not look like a ticket number. Use two letters and six digits (DN 814011), or the last four digits.")}
        </p>
      )}

      {raw && input.valid && draws.length === 0 && (
        <p className="alert" role="alert">
          {t("Results could not be loaded, so the ticket was not checked. Please try again in a moment.")}
        </p>
      )}

      {raw && input.valid && draws.length > 0 && (
        <section aria-live="polite" aria-labelledby="outcome-heading">
          <h2 id="outcome-heading">
            {matches.length > 0
              ? t("{prizes} for {number}", {
                  prizes: tCount(matches.length, "{count} possible prize", "{count} possible prizes"),
                  number,
                })
              : t("No prize found for {number}", { number })}
          </h2>
          {matches.length === 0 ? (
            <p className="empty">
              {t("This number is not among the winning numbers of the last {count} draws.", { count: draws.length })}
              {input.hasSeries ? "" : ` ${t("Only the lower tiers were checked; add the series letters to check the top prizes.")}`}
            </p>
          ) : (
            <ul className="match-list">
              {matches.map(({ draw, tier, matchedTicket, seriesUnchecked }) => (
                <li key={`${draw.lottery_code}-${draw.draw_date}-${tier.key}-${matchedTicket}`}>
                  <p className="match-prize">
                    {t(tier.label)} {tier.amount}
                  </p>
                  <p>
                    <Link href={lotteryPath(draw.lottery_code, draw.draw_date)}>
                      {t(getDrawTitle(draw))} {draw.draw_code}, {formatDate(draw.draw_date)}
                    </Link>
                    {": "}
                    {t("winning number {ticket}", { ticket: matchedTicket })}
                  </p>
                  {seriesUnchecked && (
                    <p className="match-note">
                      {t("Only the digits were compared. This prize needs the series letters to match too.")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="match-note">
            {t("A match only counts if your ticket is for that lottery and that draw date. Confirm with the Gazette result before you claim.")}
          </p>
        </section>
      )}

      <section className="prose" aria-labelledby="how-heading">
        <h2 id="how-heading">{t("How the Kerala lottery ticket check works")}</h2>
        <p>
          {t(
            "A Kerala lottery ticket number has a two-letter series and six digits, for example DN 814011. The 1st, 2nd and 3rd prizes and the consolation prize are won only by the exact ticket, so enter the series and all six digits to check them.",
          )}
        </p>
        <p>
          {t(
            "From the 4th prize down, the result lists four-digit numbers. Any ticket of that lottery ending in those four digits wins, whatever its series. The checker compares your number with every prize tier of the last {count} draws and lists each possible prize with its draw date.",
            { count: DRAWS_CHECKED },
          )}
        </p>
      </section>
    </div>
  );
};

export default CheckTicketPage;
