// Pressure-sensitive ink. Pen: real pressure (and tilt). Finger/mouse: Android rarely reports real touch
// pressure, so width comes from the finger's contact size (it grows when you press harder) and speed
// (slow = thicker, fast = thinner, like a brush).

export interface InkPoint { x: number; y: number; w: number; t: number }
export interface InkOptions { size: number; style: 'brush' | 'pen'; sensitivity: 0 | 1 | 2 | 3 }

const SENS = [0, 0.55, 1, 1.45];

export class InkTracker {
  pts: InkPoint[] = [];
  private kind = 'mouse';
  private pressures = new Set<number>();
  private contact0 = 0;
  private lastW = 1;
  constructor(private o: InkOptions) {}

  /** Base width in px for this pad. */
  get base() { return this.o.size / (this.o.style === 'brush' ? 20 : 34); }

  start(e: PointerEvent, x: number, y: number) {
    this.pts = []; this.kind = e.pointerType; this.pressures.clear();
    this.contact0 = Math.sqrt(Math.max(1, e.width * e.height));
    this.lastW = this.target(e, 0);
    this.pts.push({ x, y, w: this.lastW * (this.o.style === 'brush' ? 0.75 : 1), t: e.timeStamp });
  }

  add(e: PointerEvent, x: number, y: number) {
    const prev = this.pts[this.pts.length - 1];
    const d = Math.hypot(x - prev.x, y - prev.y);
    if (d < 0.6) return false;
    const speed = d / Math.max(1, e.timeStamp - prev.t); // px per ms
    const w = this.target(e, speed);
    this.lastW = this.lastW * 0.72 + w * 0.28; // smooth width changes
    this.pts.push({ x, y, w: this.lastW, t: e.timeStamp });
    return true;
  }

  /** Width factor for this event, around 1. */
  private target(e: PointerEvent, speed: number): number {
    const s = SENS[this.o.sensitivity];
    if (s === 0) return this.base;
    let n: number; // 0..1, 0.5 = normal
    if (this.kind === 'pen' && e.pressure > 0) {
      n = e.pressure;
      const tilt = Math.min(60, Math.hypot(e.tiltX || 0, e.tiltY || 0)) / 60; // a tilted pen lays a broader line
      n = Math.min(1, n + tilt * 0.15);
    } else {
      if (e.pressure > 0) this.pressures.add(Math.round(e.pressure * 100));
      const realPressure = this.pressures.size > 2;
      const speedN = 1 - Math.min(1, speed / (this.o.size / 260)); // slow → 1, fast → 0
      const c = Math.sqrt(Math.max(1, e.width * e.height));
      const contactN = this.contact0 > 2 ? Math.max(0, Math.min(1, 0.5 + (c - this.contact0) / this.contact0)) : 0.5;
      n = realPressure ? e.pressure * 0.6 + speedN * 0.4 : contactN * 0.4 + speedN * 0.6;
    }
    const f = 1 + s * (n - 0.5) * 1.3;
    return this.base * Math.max(0.3, Math.min(1.9, f));
  }
}

/** Draw a stroke. `taper` thins the last points (used once the stroke is finished). */
export function drawInk(ctx: CanvasRenderingContext2D, pts: InkPoint[], color: string, style: 'brush' | 'pen', taper = false) {
  if (!pts.length) return;
  ctx.save();
  ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (pts.length === 1) { ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, pts[0].w / 2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
  const n = pts.length;
  const tail = taper && style === 'brush' ? Math.min(6, Math.floor(n / 3)) : 0;
  const wAt = (i: number) => (tail && i > n - 1 - tail ? pts[i].w * Math.max(0.25, (n - 1 - i) / tail) : pts[i].w);
  // smooth with midpoints: quadratic curves between segment midpoints
  for (let i = 1; i < n; i++) {
    const a = pts[i - 1], b = pts[i];
    const m0 = i === 1 ? a : { x: (pts[i - 2].x + a.x) / 2, y: (pts[i - 2].y + a.y) / 2 };
    const m1 = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    ctx.lineWidth = (wAt(i - 1) + wAt(i)) / 2;
    ctx.beginPath(); ctx.moveTo(m0.x, m0.y); ctx.quadraticCurveTo(a.x, a.y, m1.x, m1.y);
    if (i === n - 1) ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  ctx.restore();
}
