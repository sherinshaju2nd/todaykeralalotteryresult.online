import Link from "@/components/Link";
import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { LEGAL_UPDATED, pageMetadata, site } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({ title: t("Disclaimer"), description: `${site.name} is an independent results website. It is not official, sells no tickets and makes no predictions. Always confirm results with the Kerala Government Gazette.`, path: "/disclaimer" });
};

const DisclaimerPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
  <InfoPage
    title="Disclaimer"
    path="/disclaimer"
    updated={LEGAL_UPDATED}
    numbered
    closing="Thanks for visiting. Before you make any decision, please confirm every lottery result with official government sources."
    sections={[
      {
        paragraphs: [
          `Everything on ${site.name} is published for general information only. We aim to make Kerala lottery results, winning numbers, prize details and draw schedules simple for visitors to find.`,
          "We take reasonable care to keep the information clear, accurate and current, but we cannot guarantee that it is always complete, accurate or up to date. Using this website means you accept the terms of this Disclaimer.",
        ],
      },
      {
        heading: "No official affiliation",
        paragraphs: [
          `${site.name} is an independent information website. It is not affiliated with, authorised by, sponsored by or officially connected to the Government of Kerala or the Directorate of Kerala State Lotteries, and it does not represent any government authority.`,
          'The words "Kerala lottery" are used only to describe the subject of the information. For authentic announcements and official results, refer to the Directorate of Kerala State Lotteries and government publications.',
        ],
      },
      {
        heading: "No ticket sales or distribution",
        paragraphs: [
          "We do not sell, buy or distribute Kerala lottery tickets or any other lottery tickets, and we do not promote their sale. We have no part in ticket transactions, running draws, distributing prizes or collecting payments, and we never ask for a purchase fee or registration charge.",
          "The Lotteries (Regulation) Act, 1998 allows only State Governments to organise lotteries, and Kerala's lotteries are run under the Kerala Paper Lotteries (Regulation) Rules, 2005. Kerala State lottery tickets are paper tickets sold by authorised agents, never online. Anyone selling Kerala lottery tickets online is acting neither for this website nor for the lottery department.",
        ],
      },
      {
        heading: "Verifying results",
        paragraphs: [
          "Now and then there may be errors, technical problems, delays or differences between this website and the official records. Confirm every winning number, prize amount and eligibility with the Kerala Government Gazette and the announcements of the Directorate of Kerala State Lotteries. The official record is final in every case.",
        ],
        note: "This website is not an official source: do not use it to confirm a win or to claim a prize.",
      },
      {
        heading: "Accuracy and updates",
        paragraphs: [
          "Lottery information can change, and an official announcement may not be reflected here straight away. Before a draw, the expected draw number and prize structure we show are based on earlier draws and may differ from the actual draw. We may update, correct or remove any content at any time without notice.",
        ],
      },
      {
        heading: "No predictions, no guarantee of winning",
        paragraphs: [
          "Lottery results are a matter of chance. This website makes no predictions, publishes no guessing or lucky numbers and promises no one a win. Past results, result charts and prize details are not a forecast of any future draw.",
          "The information on this site is not an encouragement to spend money on lottery tickets.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: ["We accept no responsibility for any direct or indirect loss, damage or inconvenience that results from:"],
        list: [
          "mistakes, inaccuracies or missing details in lottery information shown here;",
          "results or announcements that are updated late;",
          "decisions you take relying on information from this website;",
          "information here that differs from official government records;",
          "any loss from buying lottery tickets or taking part in a lottery;",
          "technical interruptions, or the website being unavailable.",
        ],
        after: ["It is up to each visitor to check information independently before relying on it."],
      },
      {
        heading: "External links",
        paragraphs: [
          "Some links on this website lead to external websites, including official government sites. Those sites are outside our control, and we are not responsible for their accuracy, availability, security or privacy practices. You visit them at your own discretion.",
        ],
      },
      {
        heading: "Adults only (18+) and responsible use",
        paragraphs: [
          "This website's content is meant only for adults aged 18 or older. Taking part in a lottery carries financial risk, and no prize is ever guaranteed. Never borrow money for tickets or make financial commitments based on lottery information. Nothing on this website is financial or investment advice.",
        ],
      },
      {
        heading: "Copyright",
        paragraphs: [
          "Without permission, and except where the law allows it, no one may reproduce, republish or commercially use the original text, design or other material on this website. Government departments and third parties own their own names and marks; naming them here does not mean any partnership or endorsement.",
        ],
      },
      {
        heading: "Changes to this Disclaimer",
        paragraphs: [
          "This Disclaimer may be revised when our website or the applicable requirements change. Any change is published on this page, and if you keep using the website you accept the updated Disclaimer to the extent the law permits.",
        ],
      },
    ]}
  >
    <p>
      Questions or corrections: see our <Link href="/contact">Contact</Link> page. See also the{" "}
      <Link href="/terms">Terms and conditions</Link> and <Link href="/privacy-policy">Privacy policy</Link>.
    </p>
  </InfoPage>
  );
};

export default DisclaimerPage;
