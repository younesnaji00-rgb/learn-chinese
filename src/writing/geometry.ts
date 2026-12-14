// Stroke data geometry. hanzi-writer-data uses a 1024 box with y pointing up, from y=-124 to y=900.
export interface CharData { strokes: string[]; medians: [number, number][][]; radStrokes?: number[] }
export type Pt = [number, number];

export const PAD = 0.06;

/** Canvas (CSS px) ⇄ data coordinates, for a square box of `size` px. */
export function boxTransform(size: number) {
  const pad = size * PAD, s = (size - 2 * pad) / 1024;
  return {
    s, pad,
    toCanvas: ([x, y]: Pt): Pt => [pad + x * s, pad + (900 - y) * s],
    toData: ([x, y]: Pt): Pt => [(x - pad) / s, 900 - (y - pad) / s],
    /** apply to a 2D context so stroke outlines (data coords) can be filled directly */
    apply(ctx: CanvasRenderingContext2D) { ctx.translate(pad, pad + 900 * s); ctx.scale(s, -s); },
  };
}

const pathCache = new Map<string, Path2D>();
export function strokePath(d: string): Path2D {
  let p = pathCache.get(d);
  if (!p) { p = new Path2D(d); pathCache.set(d, p); }
  return p;
}

export const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export function length(pts: Pt[]) { let l = 0; for (let i = 1; i < pts.length; i++) l += dist(pts[i - 1], pts[i]); return l; }

/** Resample a polyline to n evenly spaced points. */
export function resample(pts: Pt[], n: number): Pt[] {
  if (pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: n }, () => pts[0]);
  const total = length(pts);
  if (total === 0) return Array.from({ length: n }, () => pts[0]);
  const step = total / (n - 1), out: Pt[] = [pts[0]];
  let acc = 0, i = 1, prev = pts[0];
  while (out.length < n - 1 && i < pts.length) {
    const d = dist(prev, pts[i]);
    if (acc + d >= step) {
      const t = (step - acc) / d;
      prev = [prev[0] + t * (pts[i][0] - prev[0]), prev[1] + t * (pts[i][1] - prev[1])];
      out.push(prev); acc = 0;
    } else { acc += d; prev = pts[i]; i++; }
  }
  while (out.length < n) out.push(pts[pts.length - 1]);
  return out;
}
