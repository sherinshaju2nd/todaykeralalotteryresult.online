import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import Link from "@/components/Link";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, OPERATOR, pageMetadata, site } from "@/lib/site";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({
    title: t("Contact {site}", { site: site.name }),
    description: t("Report a wrong number, ask a question or send feedback to {site}. For prize claims, contact the Kerala State Lotteries offices.", {
      site: site.name,
    }),
    path: "/contact",
  });
};

const SUBJECT = encodeURIComponent(`${site.name}: question`);

const ContactPage = async ({ params }: PageProps) => {
  await initLocale(params);
  return (
    <InfoPage
      title={m("Contact us")}
      path="/contact"
      vars={{ site: site.name, operator: OPERATOR }}
      sections={[
        {
          paragraphs: [
            m("Have feedback, found a wrong number, or noticed something on {site} that does not work? Write to us and we will look into it."),
          ],
        },
        {
          heading: m("Corrections"),
          paragraphs: [m("If a result on this website differs from the official result, tell us:")],
          list: [
            m("the lottery name and draw number (for example Karunya Plus KN-654);"),
            m("the draw date;"),
            m("the number that is wrong and what it should be."),
          ],
          after: [m("We check correction requests against the official result and fix confirmed mistakes as quickly as we can.")],
        },
        {
          heading: m("Response time"),
          paragraphs: [
            m("We read every message and normally reply within two working days. Messages sent during the daily draw can take longer."),
          ],
        },
        {
          heading: m("What we cannot help with"),
          list: [
            m("Paying, verifying or processing a prize: we have no role in prize claims."),
            m("Buying or selling lottery tickets: we do not sell tickets, and Kerala lottery tickets are not sold online."),
            m("Predictions or lucky numbers: we do not provide them."),
          ],
        },
        {
          heading: m("Prize claims and official enquiries"),
          paragraphs: [
            m("For a prize claim, contact an authorised lottery agent, your District Lottery Office, or the Directorate of Kerala State Lotteries, Vikas Bhavan, Thiruvananthapuram. Official notices and results are published by the department on its own website and in the Kerala Government Gazette."),
          ],
        },
        {
          heading: m("About this website"),
          paragraphs: [
            OPERATOR
              ? m("{site} is an independent information website, run by {operator}. It is not affiliated with the Government of Kerala or the Directorate of Kerala State Lotteries.")
              : m("{site} is an independent information website. It is not affiliated with the Government of Kerala or the Directorate of Kerala State Lotteries."),
          ],
        },
      ]}
    >
      <p className="contact-email">
        {t("Email")}: <a href={`mailto:${CONTACT_EMAIL}?subject=${SUBJECT}`}>{CONTACT_EMAIL}</a>
      </p>
      <p>
        <Link href="/schedule">{t(site.nav.schedule)}</Link>, <Link href="/check-ticket">{t(site.nav.check)}</Link>,{" "}
        <Link href="/disclaimer">{t("Disclaimer")}</Link>.
      </p>
    </InfoPage>
  );
};

export default ContactPage;
