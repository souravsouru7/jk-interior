import { COMPANY, GLANCE, PRINCIPLES, SITE, STYLES } from "./company";
import { FAQ_GROUPS, type Faq } from "./faqs";
import { PEOPLE } from "./people";
import { SERVICES } from "./services";

const facts = GLANCE.map(([label, value]) => `- ${label}: ${value}`).join("\n");
const people = PEOPLE.map((p) => `- [${p.name}, ${p.role}](${SITE}/about/${p.slug}): ${p.answer}`).join("\n");
const qa = (faqs: readonly Faq[]) => faqs.map((f) => `**${f.q}**\n${f.a}`).join("\n\n");

/** Short company profile in Markdown, served at /llms.txt. */
export const shortProfile = () => `# ${COMPANY.name}

> ${COMPANY.summary}

## Key facts

${facts}
- Website: ${SITE}/
- Instagram: ${COMPANY.instagram}

## Founders

${people}

## Services

${SERVICES.map((s) => `- [${s.name}](${SITE}/services/${s.slug}): ${s.answer}`).join("\n")}

## Pages

- [About](${SITE}/about): the studio, its numbers and its standards
- [Services](${SITE}/services): everything the studio does
- [Frequently asked questions](${SITE}/faq): timelines, cost, warranty and how to start
- [Design philosophy](${SITE}/philosophy): the principles behind the work
- [Gallery](${SITE}/gallery): design directions by room type
- [Contact](${SITE}/contact): phone, WhatsApp, email, address and enquiry form
- [Full profile](${SITE}/llms-full.txt): all of this in one text file
`;

/** Everything in one file, served at /llms-full.txt. */
export const fullProfile = () => `# ${COMPANY.name}: full company profile

> ${COMPANY.summary}

## Key facts

${facts}
- Website: ${SITE}/
- Instagram: ${COMPANY.instagram}

## Founders

${people}

## Vision, mission and values

${PRINCIPLES.map(([label, value]) => `- ${label}: ${value}`).join("\n")}

## Design styles

${STYLES.map((s) => `- ${s.name}: ${s.text}`).join("\n")}

${SERVICES.map(
  (s) => `## ${s.name}

${s.answer}

Page: ${SITE}/services/${s.slug}

Included:
${s.includes.map((i) => `- ${i}`).join("\n")}

How it works:
${s.steps.map(([title, text], i) => `${i + 1}. ${title}: ${text}`).join("\n")}

${s.detail.title}: ${s.detail.text}

${qa(s.faqs)}`,
).join("\n\n")}

## Frequently asked questions

${FAQ_GROUPS.map((g) => `### ${g.title}\n\n${qa(g.items)}`).join("\n\n")}
`;
