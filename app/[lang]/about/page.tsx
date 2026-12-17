import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import { LOGO } from "@/lib/brand";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, OPERATOR, SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({
    title: t("About {site}", { site: site.name }),
    description: t("What {site} is, who runs it, where its results come from, how mistakes are corrected and what it does not do.", {
      site: site.name,
    }),
    path: "/about",
  });
};

const AboutPage = async ({ params }: PageProps) => {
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
              ? m("{site} is run by {operator} as an independent information service.")
              : m("{site} is run privately as an independent information service."),
            m("It is not operated by, endorsed by or affiliated with the Government of Kerala or the Directorate of Kerala State Lotteries."),
          ],
        },
        {
          heading: m("Where the numbers come from"),
          paragraphs: [
            m("Results are entered from the result sheet released by the Directorate of Kerala State Lotteries after each draw. During the draw the numbers are added as they are announced, starting with the first prize."),
            m("Draws are held at Gorky Bhavan in Thiruvananthapuram: weekly lotteries at 3:00 PM and bumper lotteries at 2:00 PM Indian time."),
          ],
        },
        {
          heading: m("How we handle mistakes"),
          paragraphs: [
            m("Transcription mistakes can happen. When we find one, or a visitor reports one, we check it against the official result and correct the page. The Kerala Government Gazette is the only result that counts for a claim, so always check your ticket against it."),
          ],
        },
        {
          heading: m("What we do not do"),
          list: [
            m("We do not sell or deliver lottery tickets. Kerala lottery tickets cannot legally be bought online."),
            m("We do not predict numbers or publish guessing numbers."),
            m("We never ask for money, bank details or a fee to release a prize."),
            m("We do not pay, verify or process prize claims."),
          ],
        },
        {
          heading: m("How the website is funded"),
          paragraphs: [
            m("The website is free to use and currently shows no advertising. If advertising is added, it will be labelled as such and will have no influence on the results we publish."),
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
