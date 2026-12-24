import { COMPANY } from "./company";

export type Person = {
  slug: string;
  name: string;
  role: string;
  qualification: string;
  /** Personal experience, which is longer than the company has existed. */
  experience: string;
  /** Direct answer to "who is this?", first thing on their page. */
  answer: string;
  /** For search results, at most about 160 characters. */
  description: string;
  focus: readonly (readonly [title: string, text: string])[];
  /** Public profiles of this person, such as LinkedIn. Add them only with their consent. */
  links: readonly string[];
};

/** Source: JK Interiors company profile (PPT). Internal duties such as margins and cash flow are left out on purpose. */
export const PEOPLE: readonly Person[] = [
  {
    slug: "jashwanth",
    name: "Jashwanth",
    role: "Founder",
    qualification: "MA",
    experience: "7+ years",
    answer: `Jashwanth is the founder of ${COMPANY.name}, an interior design studio in Manikonda, Hyderabad. With an MA and 7+ years of experience, Jashwanth leads the company's vision, client relationships and design direction.`,
    description: "Jashwanth is the founder of JK Interiors, Hyderabad. MA, 7+ years of experience. Leads company vision, client relationships and design direction.",
    focus: [
      ["Design direction", "Sets the design brief, reviews concepts and materials, and makes sure the design answers the client's needs."],
      ["Client relationships", "Leads key client conversations, understands requirements and guides proposals."],
      ["Company vision", "Sets the priorities and direction of the studio."],
      ["Brand", "Oversees how JK Interiors presents its work."],
    ],
    links: [],
  },
  {
    slug: "kushal-bandari",
    name: "Kushal Bandari",
    role: "Co-Founder",
    qualification: "BA",
    experience: "8+ years",
    answer: `Kushal Bandari is the co-founder of ${COMPANY.name}, an interior design studio in Manikonda, Hyderabad. With a BA and 8+ years of experience, Kushal leads project execution, site coordination, workmanship and delivery.`,
    description: "Kushal Bandari is the co-founder of JK Interiors, Hyderabad. BA, 8+ years of experience. Leads project execution, site coordination and delivery.",
    focus: [
      ["Execution planning", "Turns approved drawings into site schedules, activity plans and resources."],
      ["Site coordination", "Coordinates carpenters, electricians, painters, fabricators and suppliers."],
      ["Quality control", "Checks dimensions, alignment, materials and finish against the approved specifications."],
      ["Progress and handover", "Tracks daily progress, resolves site issues early and leads the final checks before handover."],
    ],
    links: [],
  },
];
