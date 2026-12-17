import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "@/components/Link";
import NextBumper from "@/components/NextBumper";
import { formatDate } from "@/lib/i18n/format";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES, type Lottery } from "@/lib/lotteries";
import { getUpcomingBumpers } from "@/lib/schedule";
import { lotteryPath, pageMetadata, site } from "@/lib/site";
import { getISTDate } from "@/lib/time";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({
    title: t("All Kerala State lotteries: weekly and bumper"),
    description: t(
      "The seven weekly Kerala lotteries and six bumper lotteries, each with its draw day, first prize and a link to its latest result.",
    ),
    path: "/lotteries",
  });
};

const Cards = ({ lotteries, announced = {} }: { lotteries: Lottery[]; announced?: Record<string, string> }) => {
  const english = getLocale() === DEFAULT_LOCALE;
  return (
    <ul className="lottery-cards">
      {lotteries.map(({ code, name, nameMl, day, jackpot, ticketPrice }) => (
        <li key={code} className={announced[code] ? "is-next" : undefined}>
          <Link href={lotteryPath(code)}>
            <span className="lc-name">{t(name)}</span>
            {/* The other-script name: Malayalam on the English page, English on translated pages. */}
            <span className="lc-ml" lang={english ? "ml" : "en"}>
              {english ? nameMl : name}
            </span>
            <span className="lc-meta">
              {t("{day}, first prize {jackpot}, ticket {price}", { day, jackpot, price: ticketPrice })}
            </span>
            {announced[code] ? (
              <span className="lc-next">{t("Next draw: {date}", { date: formatDate(announced[code]) })}</span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
};

const LotteriesPage = async ({ params }: PageProps) => {
  await initLocale(params);
  const upcoming = await getUpcomingBumpers(getISTDate());
  const announced = Object.fromEntries(upcoming.map(({ lottery, date }) => [lottery.code, date]));
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t(site.nav.lotteries), path: "/lotteries" }]} />
      <header className="page-head">
        <h1>{t("Kerala State lotteries")}</h1>
        <p className="lead">{t("Choose a lottery to see its latest result and earlier draws.")}</p>
      </header>
      <NextBumper bumper={upcoming[0] ?? null} />
      <section aria-labelledby="weekly-heading">
        <h2 id="weekly-heading">{t("Weekly lotteries")}</h2>
        <Cards lotteries={WEEKLY_LOTTERIES} />
      </section>
      <section aria-labelledby="bumper-heading">
        <h2 id="bumper-heading">{t("Bumper lotteries")}</h2>
        <Cards lotteries={BUMPER_LOTTERIES} announced={announced} />
      </section>
    </div>
  );
};

export default LotteriesPage;
