import { COMPANY, SITE } from "./company";
import type { Faq } from "./faqs";
import { PEOPLE, type Person } from "./people";
import { SERVICES, type Service } from "./services";

/**
 * Structured data (schema.org). Only facts that are also visible on the site belong here.
 * Not included because nobody has confirmed them: opening hours, PIN code, map
 * coordinates, ratings and reviews.
 */
const BUSINESS_ID = `${SITE}/#business`;
const WEBSITE_ID = `${SITE}/#website`;
const serviceUrl = (s: Service) => `${SITE}/services/${s.slug}`;

const personUrl = (p: Person) => `${SITE}/about/${p.slug}`;
const personRef = (p: Person) => ({ "@type": "Person", "@id": `${personUrl(p)}#person`, name: p.name, url: personUrl(p) });

/** On every page: who the company is. */
export const siteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "HomeAndConstructionBusiness",
      "@id": BUSINESS_ID,
      name: COMPANY.name,
      url: `${SITE}/`,
      description: COMPANY.summary,
      slogan: COMPANY.tagline,
      logo: `${SITE}/jk-icon-512.png`,
      image: `${SITE}/og-image.jpg`,
      telephone: COMPANY.phones[0].tel,
      email: COMPANY.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: COMPANY.street,
        addressLocality: COMPANY.city,
        addressRegion: COMPANY.region,
        addressCountry: "IN",
      },
      contactPoint: COMPANY.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.tel, contactType: "customer service", areaServed: "IN" })),
      areaServed: { "@type": "City", name: COMPANY.city },
      sameAs: [COMPANY.instagram],
      founder: PEOPLE.map(personRef),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Interior design services",
        itemListElement: SERVICES.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, url: serviceUrl(s) } })),
      },
    },
    { "@type": "WebSite", "@id": WEBSITE_ID, url: `${SITE}/`, name: COMPANY.name, inLanguage: "en-IN", publisher: { "@id": BUSINESS_ID } },
  ],
};

export const serviceSchema = (s: Service) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${serviceUrl(s)}#service`,
  name: s.name,
  serviceType: s.name,
  url: serviceUrl(s),
  description: s.answer,
  provider: { "@id": BUSINESS_ID },
  areaServed: { "@type": "City", name: COMPANY.city },
});

export const personSchema = (p: Person) => ({
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: personUrl(p),
  mainEntity: {
    ...personRef(p),
    description: p.answer,
    jobTitle: p.role,
    worksFor: { "@id": BUSINESS_ID },
    hasCredential: { "@type": "EducationalOccupationalCredential", credentialCategory: "degree", name: p.qualification },
    knowsAbout: ["Interior design", ...p.focus.map(([title]) => title)],
    ...(p.links.length ? { sameAs: p.links } : {}),
  },
});

export const faqSchema = (faqs: readonly Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export type Crumb = readonly [name: string, path: string];

export const breadcrumbSchema = (crumbs: readonly Crumb[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: crumbs.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE}${path}` })),
});
