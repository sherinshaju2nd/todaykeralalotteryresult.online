import InfoPage from "@/components/InfoPage";
import { pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Disclaimer",
  description: `${site.name} is an independent results website and is not connected to the Kerala State Lotteries Department.`,
  path: "/disclaimer",
});

const DisclaimerPage = () => (
  <InfoPage
    title="Disclaimer"
    path="/disclaimer"
    sections={[
      {
        heading: "Not an official website",
        paragraphs: [
          `${site.name} is privately run. It is not operated by, endorsed by or affiliated with the Government of Kerala or the Directorate of Kerala State Lotteries.`,
        ],
      },
      {
        heading: "Check before you claim",
        paragraphs: [
          "Results here are published for convenience and may contain errors. The result printed in the Kerala Government Gazette is final. Verify your ticket there, or with an authorised agent, before making any claim.",
        ],
      },
      {
        heading: "No ticket sales, no predictions",
        paragraphs: [
          "We do not sell lottery tickets and no one can lawfully sell Kerala lottery tickets online. We do not offer predictions, guessing numbers or tips. Anyone asking for a fee to release a prize is not acting for this site or for the lottery department.",
        ],
      },
      {
        heading: "Play responsibly",
        paragraphs: [
          "Lottery tickets are for adults aged 18 and over. Buy only what you can afford to lose, and seek help if lottery play is causing you harm.",
        ],
      },
    ]}
  />
);

export default DisclaimerPage;
