import Link from "@/components/Link";
import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { LEGAL_UPDATED, pageMetadata, site } from "@/lib/site";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({ title: t("Disclaimer"), description: `${site.name} is an independent results website: not official, no ticket sales, no predictions. Always verify results with the Kerala Government Gazette.`, path: "/disclaimer" });
};

const DisclaimerPage = async ({ params }: PageProps) => {
  await initLocale(params);
  return (
  <InfoPage
    englishOnly
    title="Disclaimer"
    path="/disclaimer"
    updated={LEGAL_UPDATED}
    numbered
    closing="Thank you for visiting. Please verify every lottery result through official government sources before making any decision."
    sections={[
      {
        paragraphs: [
          `The information on ${site.name} is provided for general information only. Our aim is to help visitors find Kerala lottery results, winning numbers, prize details and draw schedules in a simple way.`,
          "We make reasonable efforts to keep the information clear, accurate and current, but we do not guarantee that it is always complete, accurate or up to date. By using this website you accept the terms of this Disclaimer.",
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
          "We do not sell, buy, distribute or promote the sale of Kerala lottery tickets or any other lottery tickets. We take no part in ticket transactions, draw operations, prize distribution or payment collection, and we never ask for a purchase fee or registration charge.",
          "Under the Lotteries (Regulation) Act, 1998, only State Governments may organise lotteries, and the Kerala Paper Lotteries (Regulation) Rules, 2005 govern how Kerala's lotteries are run. Kerala State lottery tickets are physical paper tickets sold by authorised agents; they are not sold online. Anyone offering Kerala lottery tickets online is not acting for this website or for the lottery department.",
        ],
      },
      {
        heading: "Verifying results",
        paragraphs: [
          "There may be occasional errors, technical problems, delays or differences between what this website shows and official records. Verify all winning numbers, prize amounts and eligibility through the Kerala Government Gazette and announcements of the Directorate of Kerala State Lotteries. The official record is always final.",
        ],
        note: "This website must not be treated as an official source for confirming a win or claiming a prize.",
      },
      {
        heading: "Accuracy and updates",
        paragraphs: [
          "Lottery information can change, and updates may not appear here immediately after an official announcement. Expected draw numbers and prize structures shown before a draw are based on earlier draws and can differ from the actual draw. We may update, correct or remove content at any time without notice.",
        ],
      },
      {
        heading: "No predictions, no guarantee of winning",
        paragraphs: [
          "Lottery results depend on chance. This website does not predict results, publish guessing or lucky numbers, or promise that anyone will win. Past results, result charts and prize information must not be read as a forecast of future draws.",
          "We do not encourage anyone to spend money on lottery tickets because of information published here.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: ["We are not responsible for any direct or indirect loss, damage or inconvenience arising from:"],
        list: [
          "errors, inaccuracies or omissions in published lottery information;",
          "delays in updating results or announcements;",
          "decisions made on the basis of information on this website;",
          "differences between our information and official government records;",
          "losses from buying lottery tickets or taking part in a lottery;",
          "technical interruptions or the website being unavailable.",
        ],
        after: ["Visitors are responsible for verifying information independently before relying on it."],
      },
      {
        heading: "External links",
        paragraphs: [
          "This website may link to external websites, including official government sites. We do not control them and are not responsible for their accuracy, availability, security or privacy practices. Visiting them is at your own discretion.",
        ],
      },
      {
        heading: "Age restriction (18+) and responsible use",
        paragraphs: [
          "Content on this website is intended only for adults aged 18 and over. Lottery participation involves financial risk and there is no guarantee of a prize. Do not borrow money to buy tickets, and do not make financial commitments based on lottery information. This website offers no financial or investment advice.",
        ],
      },
      {
        heading: "Copyright",
        paragraphs: [
          "Original text, design and other material on this website may not be reproduced, republished or used commercially without permission, except where the law allows. Names and marks belonging to government departments or third parties remain the property of their owners; their mention here does not imply any partnership or endorsement.",
        ],
      },
      {
        heading: "Changes to this Disclaimer",
        paragraphs: [
          "We may revise this Disclaimer when our website or applicable requirements change. Changes are published on this page, and continued use of the website means you accept the updated Disclaimer to the extent the law permits.",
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
