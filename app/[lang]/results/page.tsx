import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "@/components/Link";
import ResultList from "@/components/ResultList";
import { getRecentSummaries } from "@/lib/draws";
import { formatMonth } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { fillTemplate, pageMetadata, site } from "@/lib/site";
import { FIRST_MONTH, getISTDate, listMonths } from "@/lib/time";

export const revalidate = 300;

interface PageProps {
  params: Promise<{ lang: string }>;
}

/** "Kerala Jackpot Result Chart" in the page language (the chart title without a month). */
const chartName = (): string => fillTemplate(site.seo.chartTitle, { month: "" }).split(" – ")[0].trim();

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({
    title: `${chartName()} – ${t("Latest Results by Date")}`,
    absoluteTitle: true,
    description: t(
      "Browse past Kerala lottery results on {site}. The latest draws are listed first, with every earlier month one tap away.",
      { site: site.name },
    ),
    path: "/results",
  });
};

const ResultsPage = async ({ params }: PageProps) => {
  await initLocale(params);
  const draws = await getRecentSummaries(30);
  const months = listMonths(FIRST_MONTH, getISTDate().slice(0, 7));
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t(site.nav.results), path: "/results" }]} />
      <header className="page-head">
        <h1>{chartName()}</h1>
        <p className="lead">{t("The 30 most recent draws. Choose a month below for anything older.")}</p>
      </header>
      <ResultList draws={draws} />
      <section aria-labelledby="months-heading">
        <h2 id="months-heading">{t("Result chart by month")}</h2>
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
