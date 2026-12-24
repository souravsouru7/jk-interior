import { COMPANY, NUMBERS, PHONE, STYLES } from "./company";
import { PEOPLE } from "./people";

export type Faq = { q: string; a: string };

export const FAQ_GROUPS: readonly { title: string; items: readonly Faq[] }[] = [
  {
    title: "About the studio",
    items: [
      { q: "What is JK Interiors?", a: `${COMPANY.summary} The studio has ${NUMBERS.years} years of experience, ${NUMBERS.clients} happy clients and ${NUMBERS.projects} projects delivered.` },
      { q: "Who are the founders of JK Interiors?", a: `JK Interiors was founded by ${PEOPLE.map((p) => `${p.name} (${p.role}, ${p.experience} of experience)`).join(" and ")}. Jashwanth leads the company's vision, client relationships and design direction. Kushal leads project execution, site coordination and delivery.` },
      { q: "Where is JK Interiors located?", a: `JK Interiors is at ${COMPANY.address}. Please call ${PHONE.label} before you visit.` },
      { q: "Which areas does JK Interiors work in?", a: "JK Interiors designs homes and workplaces across Hyderabad. If your site is outside the city, call us to check." },
      { q: "What makes JK Interiors different?", a: "Five things: a personal approach that starts with listening, a team of designers, planners and craftsmen, materials handpicked for performance and finish, respect for your timeline, and transparent costs with no hidden surprises." },
    ],
  },
  {
    title: "Services and design",
    items: [
      { q: "What services does JK Interiors offer?", a: "Residential interior design, commercial interior design, modular kitchens, modular furniture and storage, turnkey interiors, and 3D visualization with space planning. Interior styling is part of our work too." },
      { q: "Can I start with just one room?", a: "Yes. You can start with a single room, such as a living room, bedroom or kitchen, or have the whole home designed at once." },
      { q: "Which interior design styles can I choose from?", a: `${STYLES.map((s) => s.name).join(", ")}. We can also blend styles into one that is entirely yours.` },
      { q: "Will I see the design before work begins?", a: "Yes. We prepare mood boards, layouts and photorealistic 3D renders, and offer virtual reality walkthroughs so you can experience the space at full scale." },
      { q: "Does JK Interiors design offices, shops and hospitality spaces?", a: "Yes. We design offices, retail spaces, salons, wellness studios and hospitality interiors around your brand, your customers and how your team works." },
    ],
  },
  {
    title: "Time, cost and warranty",
    items: [
      { q: "How long does an interior project take?", a: `Our typical timeline is ${NUMBERS.days} days from start to handover. The exact time depends on the size and scope of your project, and we agree on it with you first.` },
      { q: "How much does interior design cost with JK Interiors?", a: `The cost depends on the size of the space, the scope of work and the materials you choose, so we quote for each project. You get a detailed cost breakdown with no hidden surprises. For a quote, call or WhatsApp ${PHONE.label}.` },
      { q: "Can you work within a fixed budget?", a: "Yes. We plan the design around your budget, suggest materials that give good value, and can carry out the work in phases." },
      { q: "What warranty does JK Interiors give?", a: `Projects come with a ${NUMBERS.warranty} material warranty and ${NUMBERS.maintenance} of free maintenance after handover. You receive the warranty documents and guides at handover.` },
    ],
  },
  {
    title: "Working with us",
    items: [
      { q: "What does a turnkey interior project include?", a: "Everything from start to finish: concept, budget planning, material procurement, project management, installation, styling and final handover. You get a deep-cleaned space that is ready to move into." },
      { q: "How do I start a project with JK Interiors?", a: `Call or WhatsApp ${PHONE.label}, email ${COMPANY.email}, or fill in the form on our contact page. We usually reply within 24 hours and begin with a free consultation.` },
    ],
  },
];

export const ALL_FAQS: readonly Faq[] = FAQ_GROUPS.flatMap((g) => g.items);
