import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import ResultList from "@/components/ResultList";
import { getMonthSummaries } from "@/lib/draws";
import { pageMetadata, site } from "@/lib/site";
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
    title: `Kerala lottery results, ${formatMonth(month)}`,
    description: `Every Kerala lottery draw of ${formatMonth(month)} with its first prize ticket number. Open any draw for the full prize list.`,
    path: `/results/${month}`,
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
        <h1>Kerala lottery results, {formatMonth(month)}</h1>
        <p className="lead">
          {draws.length > 0 ? `${plural(draws.length, "draw")} published this month.` : "Nothing published for this month."}
        </p>
      </header>
      <ResultList draws={draws} emptyText="There are no results for this month." />
    </div>
  );
};

export default MonthPage;
