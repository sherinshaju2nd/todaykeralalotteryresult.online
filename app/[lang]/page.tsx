import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import LiveRefresh from "@/components/LiveRefresh";
import Home from "@/components/home";
import { getHomeFaq } from "@/components/home/blocks";
import { LOGO } from "@/lib/brand";
import { getHomeData } from "@/lib/home";
import { getHomeSeo } from "@/lib/homeSeo";
import { LOCALE_META } from "@/lib/i18n/config";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { SITE_URL, absoluteUrl, pageAlternates, site } from "@/lib/site";

// Long default: the data fetches in lib/draws.ts set how often the page is really rebuilt (20 s
// during the draw window, up to 1 h otherwise; a shorter fetch revalidate lowers the page's).
export const revalidate = 86400;

interface HomeProps {
  params: Promise<{ lang: string }>;
}

/** Title and description follow today's draw: date, lottery, draw number and the winning ticket once it is out. */
export const generateMetadata = async ({ params }: HomeProps): Promise<Metadata> => {
  await initLocale(params);
  const { title, description } = await getHomeSeo(await getHomeData());
  return {
    title: { absolute: title },
    description,
    alternates: pageAlternates("/"),
    openGraph: { title, description, url: absoluteUrl("/") },
    twitter: { title, description },
  };
};

const HomePage = async ({ params }: HomeProps) => {
  await initLocale(params);
  const data = await getHomeData();
  const { event } = await getHomeSeo(data);
  return (
    <>
      <Home data={data} />
      <LiveRefresh renderedDate={data.today} complete={data.complete} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              url: SITE_URL,
              name: site.name,
              description: t(site.tagline),
              inLanguage: LOCALE_META[getLocale()].bcp47,
              publisher: { "@id": `${SITE_URL}/#organization` },
              // Lets a search box in results go straight to the ticket check.
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl("/check-ticket")}?n={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
            ...(event ? [event] : []),
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/#organization`,
              name: site.name,
              url: SITE_URL,
              logo: `${SITE_URL}${LOGO.png}`,
              image: `${SITE_URL}/opengraph-image.jpg`,
            },
            {
              "@type": "FAQPage",
              mainEntity: getHomeFaq(data).map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            },
          ],
        }}
      />
    </>
  );
};

export default HomePage;
