import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import NextBumper from "@/components/NextBumper";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES, type Lottery } from "@/lib/lotteries";
import { getUpcomingBumpers } from "@/lib/schedule";
import { lotteryPath, pageMetadata, site } from "@/lib/site";
import { formatDate, getISTDate } from "@/lib/time";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "All Kerala State lotteries: weekly and bumper",
  description:
    "The seven weekly Kerala lotteries and six bumper lotteries, each with its draw day, first prize and a link to its latest result.",
  path: "/lotteries",
});

const Cards = ({ lotteries, announced = {} }: { lotteries: Lottery[]; announced?: Record<string, string> }) => (
  <ul className="lottery-cards">
    {lotteries.map(({ code, name, nameMl, day, jackpot, ticketPrice }) => (
      <li key={code} className={announced[code] ? "is-next" : undefined}>
        <Link href={lotteryPath(code)}>
          <span className="lc-name">{name}</span>
          <span className="lc-ml" lang="ml">
            {nameMl}
          </span>
          <span className="lc-meta">
            {day}, first prize {jackpot}, ticket {ticketPrice}
          </span>
          {announced[code] ? <span className="lc-next">Next draw: {formatDate(announced[code])}</span> : null}
        </Link>
      </li>
    ))}
  </ul>
);

const LotteriesPage = async () => {
  const upcoming = await getUpcomingBumpers(getISTDate());
  const announced = Object.fromEntries(upcoming.map(({ lottery, date }) => [lottery.code, date]));
  return (
  <div className="wrap stack">
    <Breadcrumbs items={[{ label: site.nav.lotteries, path: "/lotteries" }]} />
    <header className="page-head">
      <h1>Kerala State lotteries</h1>
      <p className="lead">Choose a lottery to see its latest result and earlier draws.</p>
    </header>
    <NextBumper bumper={upcoming[0] ?? null} />
    <section aria-labelledby="weekly-heading">
      <h2 id="weekly-heading">Weekly lotteries</h2>
      <Cards lotteries={WEEKLY_LOTTERIES} />
    </section>
    <section aria-labelledby="bumper-heading">
      <h2 id="bumper-heading">Bumper lotteries</h2>
      <Cards lotteries={BUMPER_LOTTERIES} announced={announced} />
    </section>
  </div>
  );
};

export default LotteriesPage;
