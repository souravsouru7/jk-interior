import { NUMBERS } from "./company";
import type { Faq } from "./faqs";

export type Service = {
  slug: string;
  name: string;
  /** Page heading. */
  heading: string;
  title: string;
  description: string;
  /** Direct answer to "what is this?", first thing on the page. */
  answer: string;
  includes: readonly string[];
  detail: { title: string; text: string };
  steps: readonly (readonly [title: string, text: string])[];
  faqs: readonly Faq[];
};

export const SERVICES: readonly Service[] = [
  {
    slug: "residential-interior-design",
    name: "Residential interior design",
    heading: "Residential interior design in Hyderabad",
    title: "Residential Interior Design in Hyderabad | JK Interiors",
    description: "Interiors for apartments and villas in Hyderabad, designed around your routines. One room or a full home, with mood boards, 3D renders and a 10 year material warranty.",
    answer: "JK Interiors designs and builds home interiors in Hyderabad, from modern apartments to large villas. Each design starts with how you live, your routines and the colours and materials you like. You can begin with one room or transform the whole home.",
    includes: ["Living rooms, bedrooms and kitchens", "Bathrooms and kids' rooms", "Mood boards, concepts and layouts", "Theme-based styling", "Custom furniture and storage", "Lighting, decor and soft furnishings"],
    detail: { title: "A theme that fits you", text: "Choose Minimalist for clean lines and muted tones, Luxe for rich textures and layered lighting, Boho for earthy tones and layered textiles, or Scandinavian for light, natural, practical rooms. We can also blend them." },
    steps: [["We listen", "Your lifestyle, daily routines, colour and material preferences, and hopes for the space."], ["We design", "Your ideas become mood boards, concepts and layouts."], ["We build", "Materials, joinery and installation are managed by our team."], ["We hand over", "Styled, checked and ready to live in."]],
    faqs: [
      { q: "What types of homes do you design?", a: "We design interiors for apartments, villas and duplex homes." },
      { q: "Can you design only one room of my home?", a: "Yes. Many homes start with one room, such as the living room, a bedroom or the kitchen. The rest can follow later." },
    ],
  },
  {
    slug: "commercial-interior-design",
    name: "Commercial interior design",
    heading: "Commercial interior design in Hyderabad",
    title: "Commercial & Office Interior Design in Hyderabad | JK Interiors",
    description: "Office, retail, salon and hospitality interiors in Hyderabad, designed around your brand, your customers and your team's workflow. Talk to JK Interiors.",
    answer: "JK Interiors designs offices, shops, salons, wellness studios and hospitality spaces in Hyderabad. Layout, lighting, colours and materials are matched to your brand and to how your team and customers use the space.",
    includes: ["Office planning", "Retail layouts", "Salons and wellness studios", "Hospitality interiors", "Brand-led colours and materials", "Ergonomic furniture layouts"],
    detail: { title: "Space planning that helps people work", text: "We plan natural walking paths, furniture placement, clear zones, lighting, ventilation and posture-friendly layouts, so the space is comfortable as well as good-looking." },
    steps: [["Understand the brand", "Your business, values, goals and customers."], ["Plan the space", "Circulation, zones, furniture and team workflow."], ["Design the look", "Lighting, colours and materials that match your brand."], ["Deliver", "Vendors, quality checks and handover, managed for you."]],
    faqs: [
      { q: "What kinds of businesses do you design for?", a: "Startups and offices, retail shops, luxury salons, wellness studios and hospitality businesses." },
      { q: "Can the interior match our brand?", a: "Yes. Layout, lighting, colours and materials are chosen to reflect your brand identity and leave a lasting first impression." },
    ],
  },
  {
    slug: "modular-kitchens",
    name: "Modular kitchens",
    heading: "Modular kitchens in Hyderabad",
    title: "Modular Kitchen Design in Hyderabad | JK Interiors",
    description: "Modular kitchens in Hyderabad planned around how you cook: custom layouts, smart storage, durable finishes and appliance zones, with a 10 year material warranty.",
    answer: "JK Interiors designs and installs modular kitchens in Hyderabad, from compact city kitchens to open family kitchens. Every cabinet, counter and appliance zone is planned around how you cook and the exact size of your room.",
    includes: ["Custom kitchen layouts", "Smart storage", "Scratch-resistant, family-friendly surfaces", "Appliance integration", "Task and mood lighting", "Installation by our supervised crew"],
    detail: { title: "Planned for your workflow", text: "We look at how you cook, what you store and who uses the kitchen. Then we place the cabinets, counters and appliances so everyday cooking takes less effort." },
    steps: [["Measure", "Every wall is measured before anything is drawn."], ["Plan", "Cabinets, counters, storage and appliance zones."], ["Choose", "Finishes and fittings that suit your use and budget."], ["Install", "Fitted, checked and handed over."]],
    faqs: [
      { q: "Can you design a modular kitchen for a small apartment?", a: "Yes. We plan compact kitchens to use every inch, including tricky corners and uneven walls." },
      { q: "Can I get only a modular kitchen, without a full home interior?", a: "Yes. A kitchen can be a project of its own." },
    ],
  },
  {
    slug: "modular-furniture-storage",
    name: "Modular furniture and storage",
    heading: "Modular furniture and storage in Hyderabad",
    title: "Modular Furniture & Wardrobes in Hyderabad | JK Interiors",
    description: "Space-saving modular furniture, wardrobes and built-in storage in Hyderabad, made to fit your exact floor plan and built for everyday use. By JK Interiors.",
    answer: "JK Interiors makes modular furniture, wardrobes and built-in storage for homes and workplaces in Hyderabad. Each piece is sized to your floor plan, saves space and is finished to handle everyday use.",
    includes: ["Modular wardrobes, even for awkward alcoves", "Fold-away furniture", "Hidden and built-in storage", "Multi-functional layouts", "Sofas, seating, tables and desks", "Scratch-resistant, family-friendly finishes"],
    detail: { title: "Made for difficult rooms", text: "Tricky corners, uneven walls, open-plan homes and compact apartments are all workable. Furniture is scaled to your exact floor plan, so no space is wasted." },
    steps: [["Measure", "The room, its corners and its quirks."], ["Design", "Storage and furniture around what you own and do."], ["Make", "Durable materials in the finishes you choose."], ["Fit", "Installed and checked on site."]],
    faqs: [
      { q: "Can furniture be made for an unusual or small room?", a: "Yes. Our furniture is fully customized, so it can fit any shape or size of room." },
      { q: "Is the furniture suitable for homes with children?", a: "Yes. We use scratch-resistant surfaces and family-friendly finishes, and fabrics chosen for endurance as well as looks." },
    ],
  },
  {
    slug: "turnkey-interiors",
    name: "Turnkey interiors",
    heading: "Turnkey interiors in Hyderabad",
    title: "Turnkey Interior Designers in Hyderabad | JK Interiors",
    description: "Turnkey interiors in Hyderabad: concept, budget, materials, project management, installation, styling and handover by one team, typically in 45 to 60 days.",
    answer: `JK Interiors delivers turnkey interiors in Hyderabad, which means one team handles everything from the first concept to final handover. A typical project takes ${NUMBERS.days} days and ends with a deep-cleaned space that is ready to move into.`,
    includes: ["Concept and theme development", "Budget planning with a detailed cost breakdown", "Material procurement", "Project management and quality checks", "Installation and styling", "Final handover with warranties and guides"],
    detail: { title: "Clear costs, regular updates", text: "You get a detailed cost breakdown with no hidden surprises, clear timelines with milestones, daily coordination of vendors and craftsmen, and regular updates while work is on." },
    steps: [["Concept", "Consultations, inspiration boards, space flow and material direction."], ["Budget and materials", "A clear cost plan, then quality-checked materials from trusted suppliers."], ["Execution", "Vendors, contractors and craftsmen coordinated every day."], ["Styling and handover", "Final walkthrough, deep cleaning and all your documents."]],
    faqs: [
      { q: "What does turnkey mean in interior design?", a: "It means one company takes full responsibility, from design and materials to installation and handover. You do not have to manage separate vendors." },
      { q: "How long does a turnkey interior take?", a: `Typically ${NUMBERS.days} days from start to handover, depending on the size and scope of the project.` },
    ],
  },
  {
    slug: "3d-visualization-space-planning",
    name: "3D visualization and space planning",
    heading: "3D interior visualization and space planning",
    title: "3D Interior Design & Space Planning in Hyderabad | JK Interiors",
    description: "See your interior before it is built: precise space planning, photorealistic 3D renders and virtual reality walkthroughs from JK Interiors, Hyderabad.",
    answer: "JK Interiors shows you your space before it is built, using precise space planning, photorealistic 3D renders and virtual reality walkthroughs. You can check the layout, furniture and flooring at full scale and make changes while they are still easy.",
    includes: ["Precise space planning", "Photorealistic 3D renders", "Virtual reality walkthroughs", "Layout and zoning plans", "Furniture placement", "Flooring and circulation flow"],
    detail: { title: "Decide before you build", text: "A drawing can be hard to picture. A 3D render or a virtual walkthrough shows how the room will look and feel, so you can decide with confidence." },
    steps: [["Measure", "Every wall is measured before anything is drawn."], ["Plan", "Layout, zones and movement are worked out."], ["Visualize", "You see 3D renders and walk through in virtual reality."], ["Refine", "We adjust the design with you before work starts."]],
    faqs: [
      { q: "Can I see my home in 3D before work starts?", a: "Yes. We create photorealistic 3D renders of your space before execution begins." },
      { q: "Do you offer virtual reality walkthroughs?", a: "Yes. You can walk through your design in virtual reality at full scale." },
    ],
  },
];
