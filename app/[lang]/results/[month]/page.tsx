import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import ResultList from "@/components/ResultList";
import { getMonthSummaries } from "@/lib/draws";
import { formatMonth } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t, tCount } from "@/lib/i18n/t";
import { fillTemplate, pageMetadata, site } from "@/lib/site";
import { isValidMonth } from "@/lib/time";
import { monthCacheFloor, setCacheFloor } from "@/lib/cacheScope";

export const revalidate = 86400;

// Nothing is pre-built; each page is rendered on first visit and then cached (ISR).
export const generateStaticParams = (): { lang: string; month: string }[] => [];

interface MonthPageProps {
  params: Promise<{ lang: string; month: string }>;
}

export const generateMetadata = async ({ params }: MonthPageProps): Promise<Metadata> => {
  await initLocale(params);
  const { month } = await params;
  if (!isValidMonth(month)) return {};
  setCacheFloor(monthCacheFloor(month));
  return pageMetadata({
    title: fillTemplate(site.seo.chartTitle, { month: formatMonth(month) }),
    description: fillTemplate(site.seo.chartDescription, { month: formatMonth(month) }),
    path: `/results/${month}`,
    absoluteTitle: true,
  });
};

const MonthPage = async ({ params }: MonthPageProps) => {
  await initLocale(params);
  const { month } = await params;
  if (!isValidMonth(month)) notFound();
  setCacheFloor(monthCacheFloor(month));
  const draws = await getMonthSummaries(month);
  return (
    <div className="wrap stack">
      <Breadcrumbs
        items={[
          { label: t(site.nav.results), path: "/results" },
          { label: formatMonth(month), path: `/results/${month}` },
        ]}
      />
      <header className="page-head">
        <h1>{fillTemplate(site.seo.chartTitle, { month: formatMonth(month) }).split(" – ")[0]}</h1>
        <p className="lead">
          {draws.length > 0
            ? tCount(draws.length, "{count} draw published this month.", "{count} draws published this month.")
            : t("Nothing published for this month.")}
        </p>
      </header>
      <section aria-labelledby="chart-heading">
        <h2 id="chart-heading">{t("Draws and first prize numbers, {month}", { month: formatMonth(month) })}</h2>
        <ResultList draws={draws} emptyText={t("There are no results for this month.")} />
      </section>
    </div>
  );
};

export default MonthPage;
