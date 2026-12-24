import { NUMBERS } from "../lib/company";

export const STEPS = [
  { name: "Consultation", days: "Day 1", title: "It starts with a bare shell.", text: "We listen first: how you live, what you store, what you need. Every wall is measured before anything is drawn." },
  { name: "Design", days: "Day 6", title: "Every piece, planned to the centimetre.", text: "Layouts, storage and lighting are drawn in full before a single material is ordered." },
  { name: "Materials", days: "Day 19", title: "Materials, chosen in hand.", text: "Oak floors, limewash walls, travertine and walnut, chosen for how they age." },
  { name: "Execution", days: "Day 27", title: "One team, on site every day.", text: "Joinery, kitchen and furniture installed by our own supervised crew." },
  { name: "Handover", days: "Day 60", title: "Handed over on day sixty.", text: "Lights on, styled and checked, with a year of maintenance included." },
];

export const WALL_LAYERS = ["Brick and concealed conduit", "Plaster, cured and levelled", "Putty, two coats", "Finish, your choice"];

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?q=80&w=1500`;

/** Images are the ones already used on /gallery. */
export const PROJECTS = [
  { title: "Quiet Villa Living", detail: "4BHK Villa, 60-day turnkey", src: photo("1616486338812-3dadae4b4ace"), alt: "Living room in quiet neutral tones" },
  { title: "Modular Kitchen Design", detail: "Kondapur", src: photo("1556911220-bff31c812dba"), alt: "Modular kitchen with a long worktop" },
  { title: "Layered Bedroom Styling", detail: "Madhapur", src: photo("1616594039964-ae9021a400a0"), alt: "Bedroom with layered soft textiles" },
];

export const VOICES = [
  { quote: "JK Interiors understood how our family actually uses the home. The result feels polished, practical, and very personal.", name: "Ananya R.", place: "Residential, Jubilee Hills" },
  { quote: "Their material suggestions and site updates made the whole renovation feel controlled. We never felt left guessing.", name: "Rahul M.", place: "Renovation, Kondapur" },
  { quote: "The wardrobes, kitchen, and lighting were planned with a lot of care. The home finally feels calm and complete.", name: "Sravya K.", place: "Turnkey, Gachibowli" },
];

export const FACTS = [
  [NUMBERS.clients, "happy clients"],
  [NUMBERS.projects, "projects delivered"],
  [NUMBERS.years, "years of experience"],
  [NUMBERS.days, "day timelines"],
  ["1 yr", "free maintenance"],
  ["10 yr", "material warranty"],
] as const;
