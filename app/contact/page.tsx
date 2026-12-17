import Link from "next/link";
import InfoPage from "@/components/InfoPage";
import { CONTACT_EMAIL, OPERATOR, pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: `Contact ${site.name}`,
  description: `Report a wrong number, ask a question or send feedback to ${site.name}. For prize claims, contact the Kerala State Lotteries offices.`,
  path: "/contact",
});

const SUBJECT = encodeURIComponent(`${site.name}: question`);

const ContactPage = () => (
  <InfoPage
    title="Contact us"
    path="/contact"
    sections={[
      {
        paragraphs: [
          `Have feedback, found a wrong number, or noticed something on ${site.name} that does not work? Write to us and we will look into it.`,
        ],
      },
      {
        heading: "Corrections",
        paragraphs: ["If a result on this website differs from the official result, tell us:"],
        list: ["the lottery name and draw number (for example Karunya Plus KN-654);", "the draw date;", "the number that is wrong and what it should be."],
        after: ["We check correction requests against the official result and fix confirmed mistakes as quickly as we can."],
      },
      {
        heading: "Response time",
        paragraphs: ["We read every message and normally reply within two working days. Messages sent during the daily draw can take longer."],
      },
      {
        heading: "What we cannot help with",
        list: [
          "Paying, verifying or processing a prize: we have no role in prize claims.",
          "Buying or selling lottery tickets: we do not sell tickets, and Kerala lottery tickets are not sold online.",
          "Predictions or lucky numbers: we do not provide them.",
        ],
      },
      {
        heading: "Prize claims and official enquiries",
        paragraphs: [
          "For a prize claim, contact an authorised lottery agent, your District Lottery Office, or the Directorate of Kerala State Lotteries, Vikas Bhavan, Thiruvananthapuram. Official notices and results are published by the department on its own website and in the Kerala Government Gazette.",
        ],
      },
      {
        heading: "About this website",
        paragraphs: [
          `${site.name} is an independent information website${OPERATOR ? `, run by ${OPERATOR}` : ""}. It is not affiliated with the Government of Kerala or the Directorate of Kerala State Lotteries.`,
        ],
      },
    ]}
  >
    <p className="contact-email">
      Email: <a href={`mailto:${CONTACT_EMAIL}?subject=${SUBJECT}`}>{CONTACT_EMAIL}</a>
    </p>
    <p>
      Before writing, you may find your answer on the <Link href="/schedule">draw schedule</Link>, the{" "}
      <Link href="/check-ticket">ticket check</Link> or the <Link href="/disclaimer">disclaimer</Link>.
    </p>
  </InfoPage>
);

export default ContactPage;
