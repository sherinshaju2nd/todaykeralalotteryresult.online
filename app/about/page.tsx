import InfoPage from "@/components/InfoPage";
import { pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: `About ${site.name}`,
  description: `What ${site.name} is, where its results come from, and what it does not do.`,
  path: "/about",
});

const AboutPage = () => (
  <InfoPage
    title={`About ${site.name}`}
    path="/about"
    sections={[
      { paragraphs: site.about },
      {
        heading: "Where the numbers come from",
        paragraphs: [
          "Results are entered from the result sheet released by the Directorate of Kerala State Lotteries after each draw, and corrected if the published sheet changes.",
          "Mistakes can still happen in transcription. The Kerala Government Gazette is the only result that counts for a claim, so always check your ticket against it.",
        ],
      },
      {
        heading: "What we do not do",
        paragraphs: [
          "We do not sell or deliver lottery tickets, and Kerala lottery tickets cannot legally be bought online. We do not predict numbers, and we never ask for money, bank details or a fee to release a prize.",
        ],
      },
    ]}
  />
);

export default AboutPage;
