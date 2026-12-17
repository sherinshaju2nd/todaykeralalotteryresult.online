import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import LiveRefresh from "@/components/LiveRefresh";
import TodayHome from "@/components/home/TodayHome";
import { LOGO } from "@/lib/brand";
import { getHomeData } from "@/lib/home";
import { SITE_URL, absoluteUrl, site } from "@/lib/site";

// The page itself is rebuilt often; how often the database is actually read is set in lib/draws.ts.
export const revalidate = 20;

export const metadata: Metadata = {
  title: { absolute: site.seo.homeTitle },
  description: site.seo.homeDescription,
  alternates: { canonical: SITE_URL },
  openGraph: { title: site.seo.homeTitle, description: site.seo.homeDescription, url: SITE_URL },
};

const HomePage = async () => {
  const data = await getHomeData();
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
            },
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
