import InfoPage from "@/components/InfoPage";
import { pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms of use",
  description: `The terms that apply when you use ${site.name}.`,
  path: "/terms",
});

const TermsPage = () => (
  <InfoPage
    title="Terms of use"
    path="/terms"
    sections={[
      { paragraphs: [`By using ${site.name} you agree to these terms. If you do not agree, please do not use the site.`] },
      {
        heading: "Information only",
        paragraphs: [
          "This site republishes Kerala State lottery results for information. It is not an official source, and nothing on it is a claim form, a ticket or proof of a prize.",
          "We work to keep results accurate but do not guarantee that they are free of errors or delays. Decisions about a ticket should be based on the Kerala Government Gazette.",
        ],
      },
      {
        heading: "Your use of the site",
        paragraphs: [
          "You may read and share pages for personal use. Automated bulk copying of the site, or use of it to mislead others about results, is not permitted.",
          "Lottery participation is restricted to adults and is not legal in every Indian state. You are responsible for following the law where you live.",
        ],
      },
      {
        heading: "Liability",
        paragraphs: [
          "To the extent the law allows, we are not liable for any loss arising from reliance on information published here, or from the site being unavailable.",
        ],
      },
    ]}
  />
);

export default TermsPage;
