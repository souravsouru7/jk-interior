import { drawPlan, type Labels, type Pencil } from "./openerDraw";

/** What the page tells the opener. Only the parts that changed are sent. */
export type Order = {
  /** Width and height in CSS pixels, and device pixels for each of them. */
  size?: [w: number, h: number, ratio: number];
  /** How far loading has come. 1 only when the room is ready. */
  loaded?: number;
  /** Turn the finished plan into the room. */
  turn?: boolean;
  labels?: Labels;
};
export type Pace = { shortest: number; opening: number };
/** What the opener tells the page: how much is drawn, and how far it has opened. */
export type Told = { shown: number; open: number };

/** Moves the drawing along, in a worker or on the page. */
export function createPlayer(c: Pencil, { shortest, opening }: Pace, tell: (now: Told) => void) {
  let [w, h] = [0, 0];
  let labels: Labels = {};
  let loaded = 0;
  let quiet = 0; // seconds since loading last moved
  let turn = false;
  let shown = 0;
  let open = 0;
  let last = 0;
  let stopped = false;

  const step = (now: number) => {
    if (stopped) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    quiet += dt;
    if (shown < 1) {
      // keep the pencil moving slowly through the long steps, but never up to the end
      const goal = loaded === 1 ? 1 : Math.min(0.97, loaded + 0.05 * (1 - Math.exp(-quiet / 2.5)));
      const pull = Math.max(0, goal - shown) * (1 - Math.exp(-3.5 * dt));
      shown = Math.min(Math.max(goal, shown), shown + Math.min(Math.max(pull, loaded === 1 ? dt * 0.35 : 0), dt / shortest));
      if (loaded === 1 && shown > 0.999) shown = 1;
    } else if (turn) open = Math.min(1, open + dt / opening);
    if (w) drawPlan(c, w, h, shown, open, labels);
    tell({ shown, open });
    if (open < 1) next();
  };
  const next = () => {
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(step);
    else setTimeout(() => step(performance.now()), 16);
  };
  next();

  return {
    take(order: Order) {
      if (order.size) {
        let ratio = 1;
        [w, h, ratio] = order.size;
        c.canvas.width = Math.round(w * ratio);
        c.canvas.height = Math.round(h * ratio);
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
        drawPlan(c, w, h, shown, open, labels);
      }
      if (order.loaded !== undefined && order.loaded !== loaded) {
        loaded = order.loaded;
        quiet = 0;
      }
      if (order.turn) turn = true;
      if (order.labels) labels = order.labels;
    },
    stop() {
      stopped = true;
    },
  };
}
