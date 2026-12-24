import type { MetadataRoute } from "next";
import { SITE } from "../lib/company";

/** Search engines and AI assistants that are welcome by name, besides everyone else. */
const NAMED = [
  "Googlebot",
  "Bingbot",
  "Google-Extended",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
];

export default function robots(): MetadataRoute.Robots {
  const rule = { allow: "/", disallow: "/api/" };
  return {
    rules: [
      { userAgent: "*", ...rule },
      { userAgent: NAMED, ...rule },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
