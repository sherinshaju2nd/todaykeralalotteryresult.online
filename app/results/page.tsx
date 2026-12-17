import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import ResultList from "@/components/ResultList";
import { getRecentSummaries } from "@/lib/draws";
import { fillTemplate, pageMetadata, site } from "@/lib/site";
import { FIRST_MONTH, formatMonth, getISTDate, listMonths } from "@/lib/time";

export const revalidate = 300;

const CHART_NAME = fillTemplate(site.seo.chartTitle, { month: "" }).split(" – ")[0];

export const metadata = pageMetadata({
  title: `${CHART_NAME} – Latest Results by Date`,
  absoluteTitle: true,
  description: `Browse past Kerala lottery results on ${site.name}. The latest draws are listed first, with every earlier month one tap away.`,
  path: "/results",
});

const ResultsPage = async () => {
  const draws = await getRecentSummaries(30);
  const months = listMonths(FIRST_MONTH, getISTDate().slice(0, 7));
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: site.nav.results, path: "/results" }]} />
      <header className="page-head">
        <h1>{CHART_NAME}</h1>
        <p className="lead">The 30 most recent draws. Choose a month below for anything older.</p>
      </header>
      <ResultList draws={draws} />
      <section aria-labelledby="months-heading">
        <h2 id="months-heading">Result chart by month</h2>
        <ul className="chip-links">
          {months.map((month) => (
            <li key={month}>
              <Link href={`/results/${month}`}>{formatMonth(month)}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default ResultsPage;
