import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import ResultList from "@/components/ResultList";
import { getMonthSummaries } from "@/lib/draws";
import { fillTemplate, pageMetadata, site } from "@/lib/site";
import { plural } from "@/lib/text";
import { formatMonth, isValidMonth } from "@/lib/time";

export const revalidate = 3600;

// Nothing is pre-built; each page is rendered on first visit and then cached (ISR).
export const generateStaticParams = (): { month: string }[] => [];

interface MonthPageProps {
  params: Promise<{ month: string }>;
}

export const generateMetadata = async ({ params }: MonthPageProps): Promise<Metadata> => {
  const { month } = await params;
  if (!isValidMonth(month)) return {};
  return pageMetadata({
    title: fillTemplate(site.seo.chartTitle, { month: formatMonth(month) }),
    description: fillTemplate(site.seo.chartDescription, { month: formatMonth(month) }),
    path: `/results/${month}`,
    absoluteTitle: true,
  });
};

const MonthPage = async ({ params }: MonthPageProps) => {
  const { month } = await params;
  if (!isValidMonth(month)) notFound();
  const draws = await getMonthSummaries(month);
  return (
    <div className="wrap stack">
      <Breadcrumbs
        items={[
          { label: site.nav.results, path: "/results" },
          { label: formatMonth(month), path: `/results/${month}` },
        ]}
      />
      <header className="page-head">
        <h1>{fillTemplate(site.seo.chartTitle, { month: formatMonth(month) }).split(" – ")[0]}</h1>
        <p className="lead">
          {draws.length > 0 ? `${plural(draws.length, "draw")} published this month.` : "Nothing published for this month."}
        </p>
      </header>
      <section aria-labelledby="chart-heading">
        <h2 id="chart-heading">Draws and first prize numbers, {formatMonth(month)}</h2>
        <ResultList draws={draws} emptyText="There are no results for this month." />
      </section>
    </div>
  );
};

export default MonthPage;
