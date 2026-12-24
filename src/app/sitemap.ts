import type { MetadataRoute } from "next";
import { LAST_UPDATED, SITE } from "../lib/company";
import { PEOPLE } from "../lib/people";
import { SERVICES } from "../lib/services";

const PAGES = ["/", "/services", ...SERVICES.map((s) => `/services/${s.slug}`), "/about", ...PEOPLE.map((p) => `/about/${p.slug}`), "/faq", "/gallery", "/philosophy", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: `${SITE}${path}`, lastModified: LAST_UPDATED }));
}
