import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import TicketForm from "@/components/TicketForm";
import WeekStrip from "@/components/WeekStrip";
import { getDraw, getLotteryHistory, hasFirstPrize, type Draw } from "@/lib/draws";
import { getPrizeTiers } from "@/lib/prizes";
import { fillTemplate, lotteryFromSegment, lotteryPath, pageMetadata, site } from "@/lib/site";
import { plural, titleCase } from "@/lib/text";
import { formatDate, formatWeekday, getISTDate, isValidDate } from "@/lib/time";

export const revalidate = 300;

// Nothing is pre-built; each page is rendered on first visit and then cached (ISR).
export const generateStaticParams = (): { lottery: string; date: string }[] => [];

interface DrawPageProps {
  params: Promise<{ lottery: string; date: string }>;
}

const resolve = async (params: DrawPageProps["params"]) => {
  const { lottery: segment, date } = await params;
  const lottery = lotteryFromSegment(segment);
  return lottery && isValidDate(date) ? { lottery, date } : null;
};

export const generateMetadata = async ({ params }: DrawPageProps): Promise<Metadata> => {
  const resolved = await resolve(params);
  if (!resolved) return {};
  const { lottery, date } = resolved;
  const draw = await getDraw(lottery.code, date);
  const values = { lottery: lottery.name, code: draw?.draw_code ?? "", date: formatDate(date) };
  return pageMetadata({
    title: fillTemplate(site.seo.drawTitle, values),
    description: fillTemplate(site.seo.drawDescription, values),
    path: lotteryPath(lottery.code, date),
    noindex: !draw,
  });
};

/** A plain-language summary of this particular draw, built from its own numbers. */
const describeDraw = (draw: Draw, lotteryName: string): string => {
  const tiers = getPrizeTiers(draw);
  const total = tiers.reduce((sum, { tickets }) => sum + tickets.length, 0);
  const first = tiers.find(({ key }) => key === "1st");
  const place = titleCase(draw.first.location);
  const opening = `The ${lotteryName} ${draw.draw_code} draw was held on ${formatWeekday(draw.draw_date)}, ${formatDate(draw.draw_date)}.`;
  const firstLine = first
    ? ` The first prize${first.amount ? ` of ${first.amount}` : ""} went to ticket ${first.tickets[0]}${place ? `, sold in ${place}` : ""}.`
    : " The first prize has not been announced yet.";
  const totals = total > 1 ? ` This result lists ${plural(total, "winning number")} across ${plural(tiers.length, "prize tier")}.` : "";
  return `${opening}${firstLine}${totals}`;
};

const DrawPage = async ({ params }: DrawPageProps) => {
  const resolved = await resolve(params);
  if (!resolved) notFound();
  const { lottery, date } = resolved;

  const [draw, history] = await Promise.all([getDraw(lottery.code, date), getLotteryHistory(lottery.code, 40)]);
  const today = getISTDate();
  if (!draw && date !== today) notFound();

  const index = history.findIndex(({ draw_date }) => draw_date === date);
  const newer = index > 0 ? history[index - 1] : undefined;
  const older = index >= 0 ? history[index + 1] : undefined;

  return (
    <div className="wrap stack">
      <WeekStrip today={today} selected={date} />
      <Breadcrumbs
        items={[
          { label: lottery.name, path: lotteryPath(lottery.code) },
          { label: formatDate(date), path: lotteryPath(lottery.code, date) },
        ]}
      />
      <header className="page-head">
        <h1>
          {lottery.name} {draw?.draw_code ?? ""} result
        </h1>
        <p className="lead">
          <time dateTime={date}>
            {formatWeekday(date)}, {formatDate(date)}
          </time>
        </p>
      </header>
      {draw ? (
        <>
          <section className="panel" aria-label="Winning numbers">
            <FirstPrize draw={draw} />
            <PrizeTiers draw={draw} />
          </section>
          <section className="prose" aria-labelledby="summary-heading">
            <h2 id="summary-heading">About this draw</h2>
            <p>{describeDraw(draw, lottery.name)}</p>
            <p>
              Prizes from the 4th tier down are four-digit numbers and apply to tickets of every series. Compare your
              ticket with the Kerala Government Gazette result before claiming
              {hasFirstPrize(draw) ? "" : "; this page updates as more numbers are announced"}.
            </p>
          </section>
        </>
      ) : (
        <p className="empty">
          The {lottery.name} result for today has not been published yet. The draw starts at 3:00 PM and this page
          fills in as numbers are announced.
        </p>
      )}
      <section className="panel" aria-labelledby="check-heading">
        <h2 id="check-heading">Check your ticket</h2>
        <TicketForm />
      </section>
      <nav className="pager" aria-label="Other draws">
        {older ? (
          <Link href={lotteryPath(lottery.code, older.draw_date)}>
            Previous draw: {older.draw_code}, {formatDate(older.draw_date)}
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link href={lotteryPath(lottery.code, newer.draw_date)}>
            Next draw: {newer.draw_code}, {formatDate(newer.draw_date)}
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
};

export default DrawPage;
