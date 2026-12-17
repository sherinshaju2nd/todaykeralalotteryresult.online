import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const manifest = (): MetadataRoute.Manifest => ({
  name: site.name,
  short_name: site.shortName,
  description: site.tagline,
  start_url: "/",
  display: "standalone",
  background_color: site.colors.paper,
  theme_color: site.colors.brand,
  icons: [
    { src: "/icon", sizes: "192x192", type: "image/png" },
    { src: "/apple-icon", sizes: "180x180", type: "image/png" },
  ],
});

export default manifest;
