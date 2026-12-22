import Link from "@/components/Link";
import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, LEGAL_UPDATED, pageMetadata, site } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({ title: t("Terms and conditions"), description: `The terms for using ${site.name}: it is for information only, it is not an official source, it is for ages 18 and over, and our liability is limited.`, path: "/terms" });
};

const TermsPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
  <InfoPage
    title="Terms and conditions"
    path="/terms"
    updated={LEGAL_UPDATED}
    numbered
    closing={`When you use ${site.name}, you confirm that you have read and understood these Terms and Conditions and agree to them.`}
    sections={[
      {
        paragraphs: [
          `Welcome to ${site.name} ("we", "us" or "our"). Your access to and use of the website ${site.domain} (the "Service") are governed by these Terms and Conditions ("Terms"). Using the Service means you agree to these Terms. If you do not agree, please do not use the Service.`,
        ],
      },
      {
        heading: "Informational purpose only",
        paragraphs: [
          "The Service is for information only. It shows the results of Kerala State lottery draws, the draw schedule, the dates of upcoming draws and a ticket number check.",
          "We do not sell lottery tickets, arrange ticket purchases, take bets or pay prize claims. Nothing on the Service is a ticket, a claim form or proof that you won a prize.",
        ],
      },
      {
        heading: "Unofficial service",
        paragraphs: [
          `${site.name} is not affiliated with, endorsed by or connected to the Government of Kerala, the Directorate of Kerala State Lotteries or any other government body. Lottery names and other names mentioned on the Service belong to their respective owners and are used only to describe the results.`,
        ],
      },
      {
        heading: "Accuracy of results",
        paragraphs: [
          "We try to publish results fast and correctly, but data-entry mistakes, late updates, technical faults or outages can still affect them. Any draw number shown before a draw (such as an expected draw number) is an estimate.",
        ],
        note: "Important: do not treat results shown on the Service as final. Before you claim a prize or throw away a ticket, check every winning ticket against the result the Directorate of Kerala State Lotteries publishes in the Kerala Government Gazette. We accept no liability for any loss caused by wrong or late data.",
      },
      {
        heading: "Ticket number check",
        paragraphs: [
          "The ticket check matches the number you enter against the published results of recent draws. Any match is only a guide: it applies only if your ticket is for that lottery and draw date, and whether a ticket has won is decided by the official result alone.",
        ],
      },
      {
        heading: "Who may use the Service (18+)",
        paragraphs: [
          "To use the Service you must be 18 or older, or the legal age for lottery-related content where you live, and by using it you confirm that you are. Taking part in a lottery is not legal in every Indian state, and you are responsible for obeying the law where you are.",
        ],
      },
      {
        heading: "Acceptable use",
        list: [
          "Use the Service for your own personal, non-commercial purposes only.",
          "Do not copy the Service in bulk with automated tools, and do not republish its pages as your own.",
          "Do not use the Service to give anyone a false idea of a result or of who operates the Service.",
          "Do not try to disrupt the Service or to get into the systems behind it.",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "We or our licensors own the design, logo, layout, text and software of the Service, which are protected by copyright and other laws. We claim no ownership of the draw results, which the Directorate of Kerala State Lotteries publishes.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          `As far as the law permits, ${site.name} and the people who run it are not liable for any direct, indirect, incidental or consequential loss that arises from using, or being unable to use, the Service, including any decision based on a result shown here.`,
        ],
      },
      {
        heading: "Third-party links",
        paragraphs: [
          "The Service may contain links to other websites, including official government sites. Those sites are not under our control, and we are not responsible for their content, terms or privacy practices.",
        ],
      },
      {
        heading: "Changes to these Terms",
        paragraphs: [
          'We may change these Terms at any time. Changes are posted on this page with a new "Last updated" date. Continuing to use the Service after a change means you accept the updated Terms.',
        ],
      },
      {
        heading: "Contact us",
        paragraphs: [`Have a question about these Terms? Email ${CONTACT_EMAIL}.`],
      },
    ]}
  >
    <p>
      See also our <Link href="/privacy-policy">Privacy policy</Link> and <Link href="/disclaimer">Disclaimer</Link>.
    </p>
  </InfoPage>
  );
};

export default TermsPage;
