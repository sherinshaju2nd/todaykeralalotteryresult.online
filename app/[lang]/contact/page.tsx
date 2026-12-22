import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import Link from "@/components/Link";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, OPERATOR, pageMetadata, site } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({
    title: t("Contact {site}", { site: site.name }),
    description: t("Ask {site} a question, report a wrong number or send feedback. Prize claims go to the Kerala State Lotteries offices.", {
      site: site.name,
    }),
    path: "/contact",
  });
};

const SUBJECT = encodeURIComponent(`${site.name}: question`);

const ContactPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
    <InfoPage
      title={m("Contact us")}
      path="/contact"
      vars={{ site: site.name, operator: OPERATOR }}
      sections={[
        {
          paragraphs: [
            m("Found a wrong result number, a part of {site} that isn't working, or have a suggestion? Send us a message and we'll look into it."),
          ],
        },
        {
          heading: m("Corrections"),
          paragraphs: [m("If a result here does not match the official result, please tell us:")],
          list: [
            m("which lottery it was and the draw number (Karunya Plus KN-654, for example);"),
            m("the draw date;"),
            m("which number is wrong and the correct number."),
          ],
          after: [m("Each correction request is checked against the official result, and confirmed mistakes are fixed as fast as we can.")],
        },
        {
          heading: m("Response time"),
          paragraphs: [
            m("Every message is read, and we usually answer within two working days. A message sent during the daily draw may take a little longer."),
          ],
        },
        {
          heading: m("What we cannot help with"),
          list: [
            m("Paying, verifying or processing a prize: prize claims are not handled by us."),
            m("Buying or selling tickets: we sell none, and Kerala lottery tickets are not sold online at all."),
            m("Predictions or lucky numbers: we never give them."),
          ],
        },
        {
          heading: m("Prize claims and official enquiries"),
          paragraphs: [
            m("Prize claims are handled by authorised lottery agents, District Lottery Offices and the Directorate of Kerala State Lotteries at Vikas Bhavan, Thiruvananthapuram. Official notices and results come from the department itself, on its website and in the Kerala Government Gazette."),
          ],
        },
        {
          heading: m("About this website"),
          paragraphs: [
            OPERATOR
              ? m("{site} is an independent information website run by {operator}. It has no affiliation with the Government of Kerala or the Directorate of Kerala State Lotteries.")
              : m("{site} is an independent information website, with no affiliation to the Government of Kerala or the Directorate of Kerala State Lotteries."),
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
