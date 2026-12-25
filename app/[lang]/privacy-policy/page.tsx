import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, OPERATOR, pageMetadata, site } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({ title: t("Privacy policy"), description: `What ${site.name} collects when you visit, how that information is used, which service providers are involved and the rights you have.`, path: "/privacy-policy" });
};

const PrivacyPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
  <InfoPage
    title="Privacy policy"
    path="/privacy-policy"
    updated="2026-12-24"
    numbered
    sections={[
      {
        paragraphs: [
          `In this Privacy Policy, ${site.name} ("we", "us" or "our") sets out how information is handled when you use the website ${site.domain} (the "Service").${OPERATOR ? ` The Service is run by ${OPERATOR}.` : ""} If you use the Service, you agree to the practices this policy describes.`,
        ],
      },
      {
        heading: "Purpose of the Service",
        paragraphs: [
          `${site.name} is an independent website that publishes Kerala State lottery results for information only. We are not a lottery operator, we are not affiliated with the Directorate of Kerala State Lotteries, and we do not sell tickets or handle prize claims.`,
        ],
      },
      {
        heading: "Information we collect",
        list: [
          "Data collected automatically: your IP address, browser and device type, the page you asked for and when. Our hosting provider records this in standard server logs.",
          "Ticket numbers you check: when you type a number into the ticket check, it goes to our server to be compared with the published results. It is never stored with your name or an account, as the Service has no accounts.",
          "Camera ticket check: if you choose to, you can check a ticket with your camera or a photo. The picture is read inside your browser and is never uploaded to us or stored. Only the number you confirm is sent to our server.",
          "What you send us: when you email us, your email address and the contents of your message.",
        ],
        after: [
          "The Service works without signing up. Payment details, government ID numbers and lottery ticket purchase data are never collected.",
        ],
      },
      {
        heading: "How we use information",
        list: [
          "To run, secure and improve the Service.",
          "To show today's and past lottery results and run ticket checks.",
          "To respond to your questions and correction requests.",
          "To follow the law and stop abuse.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "No advertising or tracking cookies are set, and the Service doesn't rely on cookies at all, so it keeps working if your browser blocks them.",
        ],
      },
      {
        heading: "Advertising and analytics",
        paragraphs: [
          "At present the Service shows no advertising and uses no analytics or tracking tools. Before either is introduced, we will update this policy to name the provider, explain what it collects and describe how to opt out.",
        ],
      },
      {
        heading: "Service providers",
        list: [
          "Vercel is our web host. For security and reliability it keeps standard server logs, such as IP addresses and request times.",
          "The lottery results database read by the Service is stored with Supabase. No visitor data is saved there.",
          "Emails you send us pass through our email provider.",
        ],
        after: ["These providers handle data according to their own privacy policies."],
      },
      {
        heading: "Sharing and disclosure",
        paragraphs: ["Personal information is never sold. We share it only:"],
        list: [
          "with the service providers listed above, who run the Service on our behalf;",
          "if a law, regulation or legal process requires us to;",
          "to guard our rights, our visitors or the public against fraud, security issues or misuse.",
        ],
      },
      {
        heading: "Retention and security",
        paragraphs: [
          "Personal data is kept only for as long as the purposes above need it, or as long as the law requires. Emails stay until your question is resolved and are deleted within 12 months. Information is protected with reasonable technical and organisational measures, though no way of sending or storing data is completely secure.",
        ],
      },
      {
        heading: "Children",
        paragraphs: [
          "The Service is meant for adults aged 18 or older, and we do not knowingly collect personal information from anyone under 18. If you think a minor has sent us information, contact us and we will delete it.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: ["Depending on where you live, you may be entitled to:"],
        list: [
          "learn which personal data we hold about you;",
          "ask us to correct or delete it;",
          "object to, or limit, certain processing;",
          "complain to the data protection authority where you live.",
        ],
        after: [`To exercise these rights, email ${CONTACT_EMAIL}. You will get a reply within 30 days.`],
      },
      {
        heading: "Changes to this policy",
        paragraphs: ['We may update this policy from time to time. Changes are posted on this page with a new "Last updated" date.'],
      },
      {
        heading: "Contact us",
        paragraphs: [`For questions about this policy or about your data, write to ${OPERATOR ? `${OPERATOR}, ` : ""}${CONTACT_EMAIL}.`],
      },
    ]}
  />
  );
};

export default PrivacyPage;
