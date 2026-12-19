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
    description: t("Type a Kerala lottery ticket number on {site} and compare it with the winning numbers of recent draws.", {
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
          {t("We check your number against the last {count} draws. Type the series and all six digits if you also want the top prizes checked.", {
            count: DRAWS_CHECKED,
          })}
        </p>
      </header>
      <section className="panel">
        <TicketForm defaultValue={raw} />
      </section>

      {raw && !input.valid && (
        <p className="alert" role="alert">
          {t("This doesn't look like a ticket number. Enter two letters and six digits (DN 814011), or just the last four digits.")}
        </p>
      )}

      {raw && input.valid && draws.length === 0 && (
        <p className="alert" role="alert">
          {t("The results did not load, so your ticket could not be checked. Please try again shortly.")}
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
              {t("This number does not appear in the winning numbers of the last {count} draws.", { count: draws.length })}
              {input.hasSeries ? "" : ` ${t("Only the lower prizes were checked. Add the series letters to include the top prizes too.")}`}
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
                      {t("Only the digits were checked. For this prize the series letters must match as well.")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="match-note">
            {t("A match counts only when your ticket belongs to that lottery and that draw date. Check the Gazette result before you make a claim.")}
          </p>
        </section>
      )}

      <section className="prose" aria-labelledby="how-heading">
        <h2 id="how-heading">{t("How the ticket check on this site works")}</h2>
        <p>
          {t(
            "Every Kerala lottery ticket number is a two-letter series followed by six digits, such as DN 814011. Only the exact ticket wins the 1st, 2nd and 3rd prizes or the consolation prize, so type the series and all six digits to check those.",
          )}
        </p>
        <p>
          {t(
            "From the 4th prize downwards, the result shows four-digit numbers, and any ticket of that lottery ending in those digits wins, in any series. The checker matches your number against every prize tier of the last {count} draws and lists each possible prize with its draw date.",
            { count: DRAWS_CHECKED },
          )}
        </p>
      </section>
    </div>
  );
};

export default CheckTicketPage;
