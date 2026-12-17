import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES, type Lottery } from "@/lib/lotteries";
import { lotteryPath, pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "All Kerala State lotteries: weekly and bumper",
  description:
    "The seven weekly Kerala lotteries and six bumper lotteries, each with its draw day, first prize and a link to its latest result.",
  path: "/lotteries",
});

const Cards = ({ lotteries }: { lotteries: Lottery[] }) => (
  <ul className="lottery-cards">
    {lotteries.map(({ code, name, nameMl, day, jackpot, ticketPrice }) => (
      <li key={code}>
        <Link href={lotteryPath(code)}>
          <span className="lc-name">{name}</span>
          <span className="lc-ml" lang="ml">
            {nameMl}
          </span>
          <span className="lc-meta">
            {day}, first prize {jackpot}, ticket {ticketPrice}
          </span>
        </Link>
      </li>
    ))}
  </ul>
);

const LotteriesPage = () => (
  <div className="wrap stack">
    <Breadcrumbs items={[{ label: site.nav.lotteries, path: "/lotteries" }]} />
    <header className="page-head">
      <h1>Kerala State lotteries</h1>
      <p className="lead">Choose a lottery to see its latest result and earlier draws.</p>
    </header>
    <section aria-labelledby="weekly-heading">
      <h2 id="weekly-heading">Weekly lotteries</h2>
      <Cards lotteries={WEEKLY_LOTTERIES} />
    </section>
    <section aria-labelledby="bumper-heading">
      <h2 id="bumper-heading">Bumper lotteries</h2>
      <Cards lotteries={BUMPER_LOTTERIES} />
    </section>
  </div>
);

export default LotteriesPage;
