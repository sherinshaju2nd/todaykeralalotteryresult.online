import Link from "next/link";
import InfoPage from "@/components/InfoPage";
import JsonLd from "@/components/JsonLd";
import { LOGO } from "@/lib/brand";
import { CONTACT_EMAIL, OPERATOR, SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: `About ${site.name}`,
  description: `What ${site.name} is, who runs it, where its results come from, how mistakes are corrected and what it does not do.`,
  path: "/about",
});

const AboutPage = () => (
  <InfoPage
    title={`About ${site.name}`}
    path="/about"
    sections={[
      { paragraphs: site.about },
      {
        heading: "Who runs this website",
        paragraphs: [
          OPERATOR
            ? `${site.name} is run by ${OPERATOR} as an independent information service.`
            : `${site.name} is run privately as an independent information service.`,
          "It is not operated by, endorsed by or affiliated with the Government of Kerala or the Directorate of Kerala State Lotteries.",
        ],
      },
      {
        heading: "Where the numbers come from",
        paragraphs: [
          "Results are entered from the result sheet released by the Directorate of Kerala State Lotteries after each draw. During the draw the numbers are added as they are announced, starting with the first prize.",
          "Draws are held at Gorky Bhavan in Thiruvananthapuram: weekly lotteries at 3:00 PM and bumper lotteries at 2:00 PM Indian time.",
        ],
      },
      {
        heading: "How we handle mistakes",
        paragraphs: [
          "Transcription mistakes can happen. When we find one, or a visitor reports one, we check it against the official result and correct the page. The Kerala Government Gazette is the only result that counts for a claim, so always check your ticket against it.",
        ],
      },
      {
        heading: "What we do not do",
        list: [
          "We do not sell or deliver lottery tickets. Kerala lottery tickets cannot legally be bought online.",
          "We do not predict numbers or publish guessing numbers.",
          "We never ask for money, bank details or a fee to release a prize.",
          "We do not pay, verify or process prize claims.",
        ],
      },
      {
        heading: "How the website is funded",
        paragraphs: [
          "The website is free to use and currently shows no advertising. If advertising is added, it will be labelled as such and will have no influence on the results we publish.",
        ],
      },
    ]}
  >
    <p>
      Contact: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. More details are on the{" "}
      <Link href="/contact">Contact</Link>, <Link href="/disclaimer">Disclaimer</Link>,{" "}
      <Link href="/terms">Terms and conditions</Link> and <Link href="/privacy-policy">Privacy policy</Link> pages.
    </p>
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "AboutPage",
        url: absoluteUrl("/about"),
        name: `About ${site.name}`,
        mainEntity: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: site.name,
          url: SITE_URL,
          logo: absoluteUrl(LOGO.png),
          email: CONTACT_EMAIL,
          description: site.tagline,
        },
      }}
    />
  </InfoPage>
);

export default AboutPage;
