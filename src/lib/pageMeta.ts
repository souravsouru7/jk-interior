import type { Metadata } from "next";
import { COMPANY } from "./company";

/** Title, description, canonical URL and share preview for one page. */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: COMPANY.name,
      locale: "en_IN",
      url: path,
      title,
      description,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "A warm living room in golden light" }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/og-image.jpg"] },
  };
}
