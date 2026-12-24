import { COMPANY } from "../lib/company";

/**
 * Shared, mutable state between the HTML page and the 3D scene.
 * It is read every frame, so it deliberately lives outside React.
 */
export type Who = "couple" | "children" | "parents";
export type When = "mornings" | "evenings" | "allday";
export type Cook = "orderin" | "everyday" | "cooking";
export type Answers = { who?: Who; when?: When; cook?: Cook };

export const world = {
  /**
   * The one scroll value that drives everything. Section i is on screen between
   * 2i and 2i+1; the scroll from one section to the next covers 2i+1 to 2i+2.
   */
  story: 0,
  /** Hour previewed with the "Try another time" slider, or null to follow the clock. */
  previewHour: null as number | null,
  answers: {} as Answers,
  /** Where the visitor has dragged the wall peel, 0 to 1. Null until they touch it. */
  peel: null as number | null,
  /** What the scene currently shows, so a drag starts from the visible edge. */
  peelShown: 0,
  /** Name engraved on the front door as the visitor types it. */
  plate: "",
  /** The visitor is filling in the door form: the camera moves up to the plate. */
  leaning: false,
  /** Their details are saved: unlock the door and open it. */
  unlocked: false,
  pointer: { x: 0, y: 0 },
  /** Puts the text of the page at a story position, so its first fades are prepared before anyone scrolls. */
  showText: (_story: number | null) => {},
  /** Asks the canvas to draw again when it is idle. */
  wake: () => {},
};

/** Story positions at which each section starts to hold. */
export const AT = { hero: 0, hours: 2, process: 4, peel: 6, work: 8, quiz: 10, door: 12, end: 14 } as const;

export const localHour = (d = new Date()) => d.getHours() + d.getMinutes() / 60;

export const PHONE = COMPANY.phones[0].digits;
export const whatsapp = (text: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
