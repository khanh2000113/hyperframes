import glyphs from "./glyph-outlines.json";

export type Point = [number, number];
export type Contours = Point[][];
type Outline = { width: number; height: number; contours: Contours };
function isOutlineTable(value: unknown): value is Record<string, Outline> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.values(value).every((entry: unknown) => {
    if (entry === null || typeof entry !== "object") return false;
    if (!("width" in entry) || !("height" in entry) || !("contours" in entry)) return false;
    return typeof entry.width === "number" && Number.isFinite(entry.width) && entry.width > 0 &&
      typeof entry.height === "number" && Number.isFinite(entry.height) && entry.height > 0 &&
      Array.isArray(entry.contours) && entry.contours.every((contour: unknown) =>
        Array.isArray(contour) && contour.every((point: unknown) =>
          Array.isArray(point) && point.length === 2 &&
          point.every((coordinate: unknown) => typeof coordinate === "number" && Number.isFinite(coordinate))));
  });
}
const outlineData: unknown = glyphs;
if (!isOutlineTable(outlineData)) throw new TypeError("Invalid glyph outline table");
const outlines: Record<string, Outline> = outlineData;

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const linear = (t: number) => t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const soft = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
export const out = (t: number) => 1 - (1 - t) ** 3;
export const power = (t: number) => t ** 3;
export const step = (f: number, a: number, b: number, ease = smooth) => ease(clamp((f - a) / (b - a)));
export const pointMix = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
export function lane(frame: number, knots: [number, number][], ease = smooth) {
  const next = knots.findIndex(([f]) => f >= frame);
  if (next < 0) return knots.at(-1)![1];
  if (!next) return knots[0][1];
  const [a, u] = knots[next - 1], [b, v] = knots[next];
  return mix(u, v, step(frame, a, b, ease));
}
export function flow(frame: number, knots: [number, number][]) {
  const next = knots.findIndex(([f]) => f >= frame);
  if (next < 0) return knots.at(-1)![1];
  if (!next) return knots[0][1];
  const slope = (i: number) => (knots[i+1][1]-knots[i][1])/(knots[i+1][0]-knots[i][0]);
  const velocity = (i: number) => {
    if (i===0 || i===knots.length-1) return 0;
    const a=slope(i-1), b=slope(i);
    return a*b>0 ? 2*a*b/(a+b) : 0;
  };
  const [a,u]=knots[next-1], [b,v]=knots[next];
  const t=(frame-a)/(b-a), t2=t*t, t3=t*t2;
  return (2*t3-3*t2+1)*u+(t3-2*t2+t)*(b-a)*velocity(next-1)
    +(-2*t3+3*t2)*v+(t3-t2)*(b-a)*velocity(next);
}
export function recoil(f: number, hit: number, force: number, period = 10) {
  const t = (f - hit) / period;
  return t < 0 ? 0 : force * Math.sin(t * 4.7) * Math.exp(-2.5 * t);
}
export function jump(a: Point, b: Point, peak: number, u: number): Point {
  return [mix(a[0], b[0], u), mix(a[1], b[1], u) - 4 * peak * u * (1 - u)];
}
export function lettering(text: string, width: number, height: number, gap: number) {
  const chars = [...text];
  const natural = chars.reduce((sum, ch) => sum + outlines[ch].width / outlines[ch].height, 0);
  const usable = width - (chars.length - 1) * gap;
  let x = 0;
  return chars.map(ch => {
    const w = usable * outlines[ch].width / outlines[ch].height / natural;
    const shape = { char: ch, x, w, h: height };
    x += w + gap;
    return shape;
  });
}

export type Glyph = { char: string; x: number; y: number; w: number; h: number; angle?: number; flex?: number; color: string };

export function glyphPoint(g: Glyph, x: number, y: number): Point {
  // Bend the actual X coordinates rather than changing the word or glyph transform.
  const bx = x * g.w + (g.flex || 0) * Math.sin(Math.PI * y) * (1 - .42 * x);
  const by = y * g.h;
  const theta = (g.angle || 0) * Math.PI / 180;
  return [g.x + bx * Math.cos(theta) - by * Math.sin(theta),
          g.y + bx * Math.sin(theta) + by * Math.cos(theta)];
}

export function glyphContours(g: Glyph): Contours {
  return outlines[g.char].contours.map(c => c.map(([x, y]) => glyphPoint(g, x, y)));
}

export function path(contours: Contours) {
  return contours.map(contour => "M" + contour.map(([x,y]) => x.toFixed(2) + "," + y.toFixed(2)).join("L") + "Z").join("");
}

export function horizontalEdge(contours: Contours, y: number, side: "left" | "right" = "left") {
  const hits: number[] = [];
  for (const shape of contours) {
    for (let i = 0; i < shape.length; i++) {
      const [ax,ay] = shape[i], [bx,by] = shape[(i + 1) % shape.length];
      if ((ay <= y && y < by) || (by <= y && y < ay)) hits.push(mix(ax,bx,(y-ay)/(by-ay)));
    }
  }
  if (!hits.length) throw new RangeError("Contact misses glyph outline at y=" + y);
  return side === "left" ? Math.min(...hits) : Math.max(...hits);
}

const center: Point = [.5, .5];
const cross = (x: number,y: number,u: number,v: number) => x*v-y*u;

// Both outlines of the actual font O are star-shaped around the ink-box center.
function sampleContour(contour: Point[], theta: number) {
  const dx = Math.cos(theta), dy = Math.sin(theta);
  const intersections: number[] = [];
  for (let i = 0; i < contour.length; i++) {
    const a = contour[i], b = contour[(i + 1) % contour.length];
    const vx = b[0]-a[0], vy = b[1]-a[1], ax = a[0]-center[0], ay = a[1]-center[1];
    const denominator = cross(dx,dy,vx,vy);
    if (Math.abs(denominator) < 1e-9) continue;
    const t = cross(ax,ay,vx,vy) / denominator;
    const u = cross(ax,ay,dx,dy) / denominator;
    if (t > 0 && u >= -1e-8 && u < 1-1e-8) intersections.push(t);
  }
  if (intersections.length !== 1) throw new Error("O contour is not compatible with unique radial sampling");
  return intersections[0];
}
const angles = Array.from({ length: 128 }, (_,i) => 2*Math.PI*i/128);
const [outerSource, counterSource] = outlines.O.contours.map(c => angles.map(a => sampleContour(c,a)));
if (!outerSource.every((value,i) => value > counterSource[i])) throw new Error("O contour order is invalid");

export function portalContours(origin: Glyph, focus: Point, growth: number): Contours {
  const { x,y,w,h } = origin;
  const [cx,cy] = pointMix(glyphPoint(origin,.5,.5),focus,growth);
  const roll = (origin.angle ?? 0) * Math.PI / 180 * (1-growth);
  return [outerSource,counterSource].map((radii,order) => angles.map((theta,i): Point => {
    const cosine = Math.cos(theta), sine = Math.sin(theta), r = radii[i];
    const a = r*w*cosine*Math.cos(roll) - r*h*sine*Math.sin(roll);
    const b = r*w*cosine*Math.sin(roll) + r*h*sine*Math.cos(roll);
    const warp = 1 + .08 * Math.sin(3*theta + growth * 4) * Math.sin(Math.PI*growth);
    const rx = order ? 268 : 399;
    const ry = order ? 274 : 374;
    return [cx + mix(a, rx*cosine*warp, growth), cy + mix(b, ry*sine*warp, growth)];
  }));
}

