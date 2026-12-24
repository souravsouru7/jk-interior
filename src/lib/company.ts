/**
 * The one place for facts about JK Interiors. Pages, structured data, llms.txt and
 * the sitemap all read from here, so a change here changes them all.
 * Sources: the company presentation (PDF) and the existing website copy.
 */
export const SITE = "https://www.thejkinteriors.com";

const PHONES = ["919063096060", "918099961514", "919703199909"] as const;
const pretty = (p: string) => `+${p.slice(0, 2)} ${p.slice(2, 7)} ${p.slice(7)}`;

export const COMPANY = {
  name: "JK Interiors",
  city: "Hyderabad",
  /** What the company is, in one quotable sentence. */
  summary:
    "JK Interiors is an interior design studio in Manikonda, Hyderabad, that designs and executes residential, commercial and turnkey interiors, modular kitchens and custom furniture.",
  tagline: "Design is the silent ambassador of your lifestyle. Let's make it unforgettable.",
  street: "MB Constructions, Alkapuri Township, Manikonda",
  region: "Telangana",
  address: "MB Constructions, Alkapuri Township, Manikonda, Hyderabad, Telangana",
  /** Digits only, as WhatsApp and tel: links need them. The first is the main number. */
  phones: PHONES.map((digits) => ({ digits, tel: `+${digits}`, label: pretty(digits) })),
  email: "info.thejkinteriors@gmail.com",
  instagram: "https://www.instagram.com/the.jkinteriors",
  instagramName: "@the.jkinteriors",
} as const;

export const PHONE = COMPANY.phones[0];

// The township, not "MB Constructions": Google Maps knows several places with that name nearby.
// Replace both links with the exact ones once the studio has its own Google Business Profile.
const place = encodeURIComponent("Alkapuri Township, Manikonda, Hyderabad");
export const MAP_LINK = `https://www.google.com/maps/search/?api=1&query=${place}`;
export const MAP_EMBED = `https://www.google.com/maps?q=${place}&output=embed`;

export const NUMBERS = {
  clients: "100+",
  projects: "50+",
  years: "4.5+",
  days: "45–60",
  maintenance: "1 year",
  warranty: "10 year",
} as const;

export const STYLES = [
  { name: "Minimalist", text: "Clean lines, muted tones and serene layouts." },
  { name: "Luxe", text: "Rich textures, layered lighting, bold accents and timeless opulence." },
  { name: "Boho", text: "Layered textiles, earthy tones and global influences." },
  { name: "Scandinavian", text: "Light, airy and practical, with natural materials and a soft, grounded look." },
] as const;

/** The "at a glance" table on /about, also used in llms.txt. */
export const GLANCE: readonly (readonly [label: string, value: string])[] = [
  ["What we do", "Interior design and execution for homes, offices, shops and hospitality spaces"],
  ["Studio", COMPANY.address],
  ["Area served", "Hyderabad"],
  ["Studio experience", `${NUMBERS.years} years`],
  ["Track record", `${NUMBERS.clients} happy clients, ${NUMBERS.projects} projects delivered`],
  ["Typical timeline", `${NUMBERS.days} days from start to handover`],
  ["After handover", `${NUMBERS.maintenance} free maintenance and a ${NUMBERS.warranty} material warranty`],
  ["Design styles", `${STYLES.map((s) => s.name).join(", ")}, or a mix of them`],
  ["Phone", COMPANY.phones.map((p) => p.label).join(", ")],
  ["Email", COMPANY.email],
];

/** From the company profile. */
export const PRINCIPLES: readonly (readonly [label: string, value: string])[] = [
  ["Vision", "To shape interiors that bring together visual character, comfort and everyday functionality."],
  ["Mission", "To understand each client's needs, develop considered solutions and coordinate delivery with care."],
  ["Values", "Clarity, accountability, craftsmanship, practicality and client focus"],
];

/** Date the facts or pages last changed, for the sitemap. Update it when they do. */
export const LAST_UPDATED = "2026-12-24";
