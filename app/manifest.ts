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
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});

export default manifest;
