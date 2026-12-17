import InfoPage from "@/components/InfoPage";
import { CONTACT_EMAIL, pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: `Contact ${site.name}`,
  description: `How to report a wrong number or get in touch with ${site.name}.`,
  path: "/contact",
});

const ContactPage = () => (
  <InfoPage
    title="Contact"
    path="/contact"
    sections={[
      {
        paragraphs: [
          `Spotted a wrong number, a missing draw, or a page that does not work? Write to us and include the lottery name and draw date.`,
        ],
      },
      {
        heading: "Prize claims",
        paragraphs: [
          `${site.name} cannot pay, verify or process prizes. For a claim, contact an authorised lottery agent, your District Lottery Office, or the Directorate of Kerala State Lotteries in Thiruvananthapuram.`,
        ],
      },
    ]}
  >
    <p>
      Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </p>
  </InfoPage>
);

export default ContactPage;
