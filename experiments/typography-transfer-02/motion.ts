import { conveyor, panelReveal, diagonalStack, knockoutCard, fitText } from "./vendor/reanimate.mjs";

type Box = [number, number, number, number];
type Ease = (progress: number) => number;

export type Settings = {
  opening: string;
  action: string;
  fragments: [string, string, string];
  takeaway: [string, string, string];
  maskGlyph: string;
  accent: string;
  ink: string;
  paper: string;
  cameraOffset: [number, number];
  cameraScale: number;
  actionTilt: number;
  stagger: number;
};

export const defaultSettings: Settings = {
  opening: "STOP", action: "TRANSLATING", fragments: ["WORD", "BY", "WORD"],
  takeaway: ["THINK", "IN", "CHUNKS"], maskGlyph: "D",
  accent: "#6D28D9", ink: "#141416", paper: "#F7F6F2",
  cameraOffset: [0, 0], cameraScale: 1, actionTilt: -13, stagger: 7,
};

// Frame windows for the host choreography. The imported canvases retain their own sampled tracks.
export const timing = {
  open: [0, 44], panel: [39, 142], action: [45, 142], fragments: [89, 147],
  portal: [141, 175], card: [169, 215], resolve: [207, 269],
} as const;

const family = '"Transfer Vietnam", sans-serif';
const font = {
  fontFamily: family, fontWeight: "900", fontSize: 2200, letterSpacing: 0,
  lineSpacing: 1.12, alignment: "left", stretch: true, intensity: 1,
};
const linear: Ease = t => t;
const out: Ease = t => 1 - (1 - t) ** 3;
const smooth: Ease = t => t * t * (3 - 2 * t);
const accelerate: Ease = t => t ** 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const progress = (f: number, start: number, end: number, ease: Ease = smooth) =>
  ease(Math.max(0, Math.min(1, (f - start) / (end - start))));
const rad = (degrees: number) => degrees * Math.PI / 180;
const panelBase = 32;
const panelScale = 1.86;
const panelRestTop = panelBase + 356 * panelScale;

function layer(ctx: CanvasRenderingContext2D, paint: () => void) {
  ctx.save();
  try { paint(); } finally { ctx.restore(); }
}
function turn(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, sx = 1, sy = sx) {
  ctx.translate(x, y);
  ctx.rotate(rad(angle));
  ctx.scale(sx, sy);
  ctx.translate(-x, -y);
}
function fill(ctx: CanvasRenderingContext2D, color: string, box: Box = [0, 0, 720, 1280]) {
  ctx.fillStyle = color;
  ctx.fillRect(...box);
}
function type(ctx: CanvasRenderingContext2D, value: string, box: Box, color: string, weight = "900") {
  fitText(ctx, value, box, font, { color, weight, fillWidth: true });
}

function opening(ctx: CanvasRenderingContext2D, f: number, p: Settings) {
  const characters = [...new Intl.Segmenter().segment(p.opening)].map(({ segment }) => segment);
  const travel = characters.slice(0, -1).reduce((sum, letter) => sum + (letter.trim() ? 1 : .48), 0);
  const pitch = travel === 0 ? 509 : Math.min(820, 3065 / travel);
  const fittedScale = 632 / (Math.max(0, travel + 1) * pitch - 29);
  const brake = progress(f, 8, 29, out);
  const pull = progress(f, 11, 30, out);
  const shove = progress(f, 37, 46, accelerate);
  const sx = mix(1.09, fittedScale, pull) * (1 + .12 * shove);
  const sy = mix(1.45, .72, pull) * (1 + .24 * shove);
  layer(ctx, () => {
    ctx.translate(mix(-24, 44, pull) - 740 * shove, mix(155, 409, pull) - 84 * shove);
    ctx.scale(sx, sy);
    conveyor(ctx, Math.min(32.5, f * .98), {
      ...font, text: p.opening, ink: p.ink, intensity: 1 - brake,
    });
  });
  if (f >= 27 && f <= 44) {
    const rail = progress(f, 27, 37, out);
    fill(ctx, p.accent, [44 - 770 * shove, 928 - 40 * shove, 632 * rail, 9 + 17 * shove]);
  }
}

function action(ctx: CanvasRenderingContext2D, f: number, p: Settings) {
  const entry = progress(f, 45, 69, out);
  const pull = progress(f, 76, 94, out);
  const exit = progress(f, 121, 144, accelerate);
  const angle = mix(-72, p.actionTilt, entry) + 8 * pull - 18 * exit;
  layer(ctx, () => {
    ctx.translate(760 * (1 - entry) - 620 * exit, 136 * (1 - entry) - 155 * pull - 220 * exit);
    turn(ctx, 360, 641, angle, mix(1.38, 1, entry) * mix(1, .86, pull));
    type(ctx, p.action, [44, 574, 632, 108], p.ink);
    layer(ctx, () => {
      turn(ctx, 61, 535, -90);
      type(ctx, p.opening, [61, 535, 172, 48], p.accent);
    });
    fill(ctx, p.accent, [44, 704, 632, 10]);
  });
}

function panel(ctx: CanvasRenderingContext2D, f: number, p: Settings) {
  const sourceFrame = 33 + 16 * progress(f, 39, 77, linear) + 13 * progress(f, 77, 100, linear);
  const split = progress(f, 136, 151, accelerate);
  layer(ctx, () => {
    ctx.translate(0, panelBase + 620 * split);
    ctx.scale(720 / 719, panelScale);
    panelReveal(ctx, sourceFrame, { ...font, text: "", panelColor: p.accent, mask: true });
  });
}

function fragments(ctx: CanvasRenderingContext2D, f: number, p: Settings) {
  const drag = progress(f, 91, 111, out);
  const drift = progress(f, 111, 142, linear);
  const split = progress(f, 142, 147, accelerate);
  const sourceFrame = 221 + drag * 9 + drift * 22 + split * 2;
  const rows = p.fragments.map((word, i) => f >= 89 + i * p.stagger ? word : "").join("\n");
  layer(ctx, () => {
    const clipTop = panelRestTop + 620 * progress(f, 136, 151, accelerate);
    ctx.beginPath();
    ctx.rect(0, clipTop, 720, 1280 - clipTop);
    ctx.clip();
    ctx.translate(mix(59, 48, drift), mix(598, 610, drag) + drift * 4 + 26 * split);
    ctx.scale(.91, .97);
    diagonalStack(ctx, sourceFrame, {
      ...font, text: rows, ink: p.paper, lineSpacing: 1.24, intensity: .87, stretch: false,
    });
  });
}

function card(ctx: CanvasRenderingContext2D, f: number, p: Settings) {
  const contraction = progress(f, 172, 183, linear);
  const flip = progress(f, 183, 203, linear);
  const shutter = progress(f, 205, 215, accelerate);
  const sourceFrame = 144 + 14 * contraction + 15 * flip;
  const age = progress(f, 169, 173, out);
  layer(ctx, () => {
    ctx.translate(360 + 6 * flip, 665 - 44 * flip);
    const scale = mix(.83, .94, age) * (1 + 8 * shutter);
    ctx.scale(scale, scale);
    ctx.translate(-360, -360);
    knockoutCard(ctx, sourceFrame, {
      ...font, text: [p.takeaway[0], p.takeaway.slice(1).join(" ")].join("\n"),
      ink: p.paper, panelColor: p.accent, mask: true, fontSize: 124, alignment: "center",
      lineSpacing: .78,
    });
  });
}

function resolve(ctx: CanvasRenderingContext2D, f: number, p: Settings) {
  const resolve = progress(f, 212, 229, out);
  const surge = progress(f, 239, 256, accelerate);
  const rebound = progress(f, 256, 269, out);
  const scale = mix(.78, 1, resolve) + .12 * surge - .09 * rebound;
  fill(ctx, p.paper, [-1440, -1920, 3600, 5120]);
  layer(ctx, () => {
    ctx.translate(-35 * (1 - resolve), 24 * (1 - resolve) - 23 * surge + 15 * rebound);
    turn(ctx, 360, 650, mix(17, -6, resolve) + 6 * surge - 3 * rebound, scale);
    type(ctx, p.takeaway[0], [49, 427, 581, 216], p.ink);
    type(ctx, p.takeaway[1], [62, 681, 87, 76], p.ink, "600");
    type(ctx, p.takeaway[2], [163, 676, 506, 154], p.accent);
    fill(ctx, p.accent, [162, 854, 506 * progress(f, 213, 232, out), 10]);
  });
}

function glyphPortal(ctx: CanvasRenderingContext2D, buffer: HTMLCanvasElement, f: number, p: Settings) {
  const mask = buffer.getContext("2d");
  if (!mask) throw new Error("Portal buffer requires Canvas 2D");
  mask.setTransform(1.5, 0, 0, 1.5, 0, 0);
  mask.clearRect(0, 0, 720, 1280);
  fill(mask, p.ink);
  card(mask, f, p);
  const dive = progress(f, 144, 174, accelerate);
  const approach = progress(f, 141, 149, out);
  const scale = mix(.3, 1, approach) * (1 + 55 * dive);
  const x = mix(414, 360, dive);
  const y = mix(1140, 644, progress(f, 144, 166, smooth));
  // Keep the optical center on the thick left stem while the counter crosses frame.
  mask.globalCompositeOperation = "destination-in";
  layer(mask, () => {
    mask.translate(x, y);
    mask.rotate(rad(13 * (1 - dive)));
    mask.scale(scale, scale);
    type(mask, p.maskGlyph, [-35, -139, 300, 278], p.paper);
  });
  mask.globalCompositeOperation = "source-over";
  ctx.drawImage(buffer, 0, 0, 720, 1280);
}

export function draw(canvas: HTMLCanvasElement, buffer: HTMLCanvasElement, f: number, p: Settings) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Composition requires Canvas 2D");
  ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
  fill(ctx, f < 175 || f >= 216 ? p.paper : p.ink);
  layer(ctx, () => {
    const [dx, dy] = p.cameraOffset;
    ctx.translate(dx, dy);
    turn(ctx, 360, 640, 0, p.cameraScale);
    if (f <= timing.open[1]) opening(ctx, f, p);
    if (f >= timing.panel[0] && f <= 151) panel(ctx, f, p);
    if (f >= timing.action[0] && f <= timing.action[1]) action(ctx, f, p);
    if (f >= timing.fragments[0] && f <= timing.fragments[1]) fragments(ctx, f, p);
    if (f >= timing.portal[0] && f < 175) glyphPortal(ctx, buffer, f, p);
    if (f >= 175 && f <= timing.card[1]) card(ctx, f, p);
    if (f >= timing.resolve[0]) {
      layer(ctx, () => {
        const open = progress(f, 207, 216, accelerate);
        ctx.beginPath();
        // This aperture grows out of the rotating card in its local plane.
        if (f < 216) {
          turn(ctx, 365, 621, mix(25.5, 12, open));
          ctx.rect(365 - 850 * open, 621 - 1100 * open, 1700 * open, 2200 * open);
          ctx.clip();
          turn(ctx, 365, 621, -mix(25.5, 12, open));
        }
        resolve(ctx, f, p);
      });
    }
  });
}

