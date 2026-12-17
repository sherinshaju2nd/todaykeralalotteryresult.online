import Link from "@/components/Link";
import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, LEGAL_UPDATED, pageMetadata, site } from "@/lib/site";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({ title: t("Terms and conditions"), description: `The terms that apply when you use ${site.name}: information only, not an official source, 18+ only, and the limits of our liability.`, path: "/terms" });
};

const TermsPage = async ({ params }: PageProps) => {
  await initLocale(params);
  return (
  <InfoPage
    englishOnly
    title="Terms and conditions"
    path="/terms"
    updated={LEGAL_UPDATED}
    numbered
    closing={`By using ${site.name}, you confirm that you have read, understood and agree to these Terms and Conditions.`}
    sections={[
      {
        paragraphs: [
          `Welcome to ${site.name} ("we", "us" or "our"). These Terms and Conditions ("Terms") govern your access to and use of the website ${site.domain} (the "Service"). By using the Service you agree to these Terms. If you do not agree, please do not use the Service.`,
        ],
      },
      {
        heading: "Informational purpose only",
        paragraphs: [
          "The Service is provided for information only. It shows Kerala State lottery draw results, the draw schedule, upcoming draw dates and a ticket number check.",
          "We do not sell lottery tickets, arrange ticket purchases, accept bets or pay prize claims. Nothing on the Service is a ticket, a claim form or proof of a prize.",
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
          "We work to publish results quickly and correctly. Results can still be affected by data-entry mistakes, delays in updating, technical faults or outages. Draw numbers shown before a draw (for example an expected draw number) are estimates.",
        ],
        note: "Important: results shown on the Service must not be treated as final. Verify every winning ticket against the result published in the Kerala Government Gazette by the Directorate of Kerala State Lotteries before you claim a prize or discard a ticket. We accept no liability for loss caused by incorrect or delayed data.",
      },
      {
        heading: "Ticket number check",
        paragraphs: [
          "The ticket check compares the number you type with the published results of recent draws. A match is a guide only: it counts only if your ticket is for that lottery and that draw date, and only the official result decides whether a ticket has won.",
        ],
      },
      {
        heading: "Who may use the Service (18+)",
        paragraphs: [
          "You must be at least 18 years old, or the legal age for lottery-related content where you live, to use the Service. By using it you confirm that you meet this requirement. Lottery participation is not lawful in every Indian state; you are responsible for following the law where you are.",
        ],
      },
      {
        heading: "Acceptable use",
        list: [
          "Use the Service for personal, non-commercial purposes.",
          "Do not copy the Service in bulk by automated means, or republish its pages as your own.",
          "Do not use the Service to mislead anyone about a result or about who operates it.",
          "Do not attempt to disrupt the Service or gain access to systems behind it.",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "The design, logo, layout, text and software of the Service belong to us or our licensors and are protected by copyright and other laws. The draw results themselves are published by the Directorate of Kerala State Lotteries; we claim no ownership of them.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          `To the fullest extent permitted by law, ${site.name} and the people who run it are not liable for any direct, indirect, incidental or consequential loss arising from your use of, or inability to use, the Service, including any decision made on the basis of a result shown here.`,
        ],
      },
      {
        heading: "Third-party links",
        paragraphs: [
          "The Service may link to other websites, including official government sites. We do not control those sites and are not responsible for their content, terms or privacy practices.",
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
        paragraphs: [`Questions about these Terms can be sent to ${CONTACT_EMAIL}.`],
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
