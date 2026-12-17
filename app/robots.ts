import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

const DISALLOW = ["/check-ticket?*", "/api/"];

/** AI assistants and answer engines: named so they are clearly welcome to read and cite results. */
const AI_ANSWER_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot-Extended",
  "Bingbot",
];

/** Scrapers and SEO-tool crawlers that use bandwidth and send no visitors. */
const BLOCKED_BOTS = ["Bytespider", "CCBot", "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "PetalBot"];

const robots = (): MetadataRoute.Robots => ({
  rules: [
    { userAgent: "*", allow: "/", disallow: DISALLOW },
    { userAgent: AI_ANSWER_BOTS, allow: "/", disallow: DISALLOW },
    { userAgent: BLOCKED_BOTS, disallow: ["/"] },
  ],
  sitemap: `${SITE_URL}/sitemap.xml`,
});

export default robots;
