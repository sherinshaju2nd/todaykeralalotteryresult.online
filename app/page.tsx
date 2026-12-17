import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import LiveRefresh from "@/components/LiveRefresh";
import TodayHome from "@/components/home/TodayHome";
import { LOGO } from "@/lib/brand";
import { getHomeData } from "@/lib/home";
import { getHomeSeo } from "@/lib/homeSeo";
import { FEED_ALTERNATE, SITE_URL, absoluteUrl, site } from "@/lib/site";

// The page itself is rebuilt often; how often the database is actually read is set in lib/draws.ts.
export const revalidate = 20;

/** Title and description follow today's draw: date, lottery, draw number and the winning ticket once it is out. */
export const generateMetadata = async (): Promise<Metadata> => {
  const { title, description } = await getHomeSeo(await getHomeData());
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: SITE_URL, types: FEED_ALTERNATE },
    openGraph: { title, description, url: SITE_URL },
    twitter: { title, description },
  };
};

const HomePage = async () => {
  const data = await getHomeData();
  const { event } = await getHomeSeo(data);
  return (
    <>
      <TodayHome data={data} />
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
              description: site.tagline,
              inLanguage: "en-IN",
              publisher: { "@id": `${SITE_URL}/#organization` },
              // Lets a search box in results go straight to the ticket check.
              potentialAction: {
                "@type": "SearchAction",
                target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/check-ticket?n={search_term_string}` },
                "query-input": "required name=search_term_string",
              },
            },
            ...(event ? [event] : []),
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/#organization`,
              name: site.name,
              url: SITE_URL,
              logo: absoluteUrl(LOGO.png),
              image: absoluteUrl("/opengraph-image.jpg"),
            },
            {
              "@type": "FAQPage",
              mainEntity: site.home.faq.map(({ q, a }) => ({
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
