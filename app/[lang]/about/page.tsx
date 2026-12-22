import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import { LOGO } from "@/lib/brand";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, OPERATOR, SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({
    title: t("About {site}", { site: site.name }),
    description: t("About {site}: who runs it, where the results come from, how mistakes get fixed and what the site does not do.", {
      site: site.name,
    }),
    path: "/about",
  });
};

const AboutPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
    <InfoPage
      title={m("About {site}")}
      path="/about"
      vars={{ site: site.name, operator: OPERATOR }}
      sections={[
        { paragraphs: site.about },
        {
          heading: m("Who runs this website"),
          paragraphs: [
            OPERATOR
              ? m("{site} is an independent information service, run by {operator}.")
              : m("{site} is an independent information service run privately."),
            m("It has no connection with the Government of Kerala or the Directorate of Kerala State Lotteries, which neither run it nor endorse it."),
          ],
        },
        {
          heading: m("Where the numbers come from"),
          paragraphs: [
            m("After each draw, we enter the results from the result sheet the Directorate of Kerala State Lotteries releases. While the draw is live, numbers go up as they are announced, beginning with the first prize."),
            m("Every draw takes place at Gorky Bhavan, Thiruvananthapuram. Weekly lotteries start at 3:00 PM and bumper lotteries at 2:00 PM, Indian time."),
          ],
        },
        {
          heading: m("How we handle mistakes"),
          paragraphs: [
            m("Mistakes in copying numbers can happen. If we spot one, or a visitor tells us about one, we compare it with the official result and fix the page. Only the Kerala Government Gazette result counts for a claim, so always match your ticket against it."),
          ],
        },
        {
          heading: m("What we do not do"),
          list: [
            m("We neither sell nor deliver lottery tickets. By law, Kerala lottery tickets cannot be bought online."),
            m("We never predict numbers or publish guessing numbers."),
            m("Nobody from this site will ever ask you for money, bank details or a fee to release a prize."),
            m("Prize claims are not paid, verified or processed by us."),
          ],
        },
        {
          heading: m("How the website is funded"),
          paragraphs: [
            m("Using the website costs nothing, and at present it carries no advertising. Should advertising be added, it will be clearly labelled and will not affect the results we publish."),
          ],
        },
      ]}
    >
      <p>
        {t("Contact")}: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. <Link href="/contact">{t("Contact")}</Link>,{" "}
        <Link href="/disclaimer">{t("Disclaimer")}</Link>, <Link href="/terms">{t("Terms and conditions")}</Link>,{" "}
        <Link href="/privacy-policy">{t("Privacy policy")}</Link>.
      </p>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: absoluteUrl("/about"),
          name: t("About {site}", { site: site.name }),
          mainEntity: {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: site.name,
            url: SITE_URL,
            logo: `${SITE_URL}${LOGO.png}`,
            email: CONTACT_EMAIL,
            description: t(site.tagline),
          },
        }}
      />
    </InfoPage>
  );
};

export default AboutPage;
