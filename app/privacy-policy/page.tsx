import InfoPage from "@/components/InfoPage";
import { CONTACT_EMAIL, pageMetadata, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy policy",
  description: `How ${site.name} handles visitor data and cookies.`,
  path: "/privacy-policy",
});

const PrivacyPage = () => (
  <InfoPage
    title="Privacy policy"
    path="/privacy-policy"
    sections={[
      {
        paragraphs: [
          `This policy explains what information ${site.name} (${site.domain}) handles when you visit. We keep it short because we collect very little.`,
        ],
      },
      {
        heading: "What we collect",
        paragraphs: [
          "You can use this site without an account. We do not ask for your name, phone number or payment details.",
          "A ticket number you type into the checker is sent to our server to compare it with published results. It is not stored with anything that identifies you.",
          "Our hosting provider records standard server logs, such as IP address, browser type and the page requested, to keep the site secure and running.",
        ],
      },
      {
        heading: "Cookies",
        paragraphs: [
          "This site does not show advertising and does not set advertising or tracking cookies.",
        ],
      },
      {
        heading: "Children",
        paragraphs: ["This site is intended for adults aged 18 and over. We do not knowingly collect data from children."],
      },
      {
        heading: "Changes and contact",
        paragraphs: [`If this policy changes, the new version is published on this page. Questions can be sent to ${CONTACT_EMAIL}.`],
      },
    ]}
  />
);

export default PrivacyPage;
