import { createPlayer, type Order, type Pace, type Told } from "./openerPlayer";

/** Draws the opener away from the page, so the pencil keeps moving while the page prepares the room. */
export type Start = { canvas: OffscreenCanvas; pace: Pace };

let player: ReturnType<typeof createPlayer> | undefined;
const post = (now: Told) => (self as unknown as Worker).postMessage(now);

self.onmessage = ({ data }: MessageEvent<Start | Order>) => {
  if ("canvas" in data) player = createPlayer(data.canvas.getContext("2d")!, data.pace, post);
  else player?.take(data);
};
