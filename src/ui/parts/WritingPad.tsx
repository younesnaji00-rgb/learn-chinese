// The copybook writing pad: a 田/米 grid, a faint model (all, half or none of the strokes),
// pressure ink, and stroke-by-stroke checking. Finger, stylus or mouse.
import { useEffect, useRef } from 'preact/hooks';
import { boxTransform, strokePath, type CharData, type Pt } from '../../writing/geometry';
import { matchStroke, type StrokeVerdict } from '../../writing/matcher';
import { InkTracker, drawInk, type InkPoint } from '../../writing/ink';
import type { Round } from '../../core/exercises';
import { cssVar } from './colors';

export interface PadSettings { grid: 'tian' | 'mi'; ink: 'brush' | 'pen'; pressure: 0 | 1 | 2 | 3; stylusOnly: boolean }
export interface PadResult { mistakes: number; hints: number; ms: number; snapshot: string }
export interface PadApi { hint(): void; restart(): void }

interface Props {
  data: CharData; size: number; round: Round; settings: PadSettings;
  onStroke?: (done: number, total: number) => void;
  onMiss?: (verdict: StrokeVerdict, missesOnStroke: number) => void;
  onComplete: (r: PadResult) => void;
  api?: (a: PadApi) => void;
}

/** Strokes the faint model shows in each round. */
export const ghostStrokes = (round: Round, n: number) =>
  round === 'trace' ? Array.from({ length: n }, (_, i) => i) : round === 'half' ? Array.from({ length: n }, (_, i) => i).filter((i) => i % 2 === 0) : [];

/** Draw the 田字格 / 米字格 practice grid. */
export function drawGrid(ctx: CanvasRenderingContext2D, size: number, kind: 'tian' | 'mi', frame: string, soft: string) {
  const lw = Math.max(1, size / 220);
  ctx.save();
  ctx.strokeStyle = soft; ctx.lineWidth = lw; ctx.setLineDash([size / 40, size / 50]);
  ctx.beginPath();
  ctx.moveTo(size / 2, 0); ctx.lineTo(size / 2, size); ctx.moveTo(0, size / 2); ctx.lineTo(size, size / 2);
  if (kind === 'mi') { ctx.moveTo(0, 0); ctx.lineTo(size, size); ctx.moveTo(size, 0); ctx.lineTo(0, size); }
  ctx.stroke();
  ctx.setLineDash([]); ctx.strokeStyle = frame; ctx.lineWidth = lw * 2;
  ctx.strokeRect(lw, lw, size - 2 * lw, size - 2 * lw);
  ctx.restore();
}

function setup(cv: HTMLCanvasElement, size: number) {
  const dpr = Math.min(3, devicePixelRatio || 1);
  cv.width = Math.round(size * dpr); cv.height = Math.round(size * dpr);
  cv.style.width = `${size}px`; cv.style.height = `${size}px`;
  const ctx = cv.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

export function WritingPad({ data, size, round, settings, onStroke, onMiss, onComplete, api }: Props) {
  const bgRef = useRef<HTMLCanvasElement>(null), inkRef = useRef<HTMLCanvasElement>(null), liveRef = useRef<HTMLCanvasElement>(null);
  const st = useRef({ cur: 0, mistakes: 0, hints: 0, missesHere: 0, t0: 0, penSeen: false, drawing: false, busy: false, done: false, anim: 0 });
  const cb = useRef({ onStroke, onMiss, onComplete });
  cb.current = { onStroke, onMiss, onComplete };

  useEffect(() => {
    const bg = setup(bgRef.current!, size), ink = setup(inkRef.current!, size), live = setup(liveRef.current!, size);
    const T = boxTransform(size);
    const col = { grid: cssVar('--grid'), soft: cssVar('--grid-soft'), ghost: cssVar('--ghost'), ink: cssVar('--ink'), accent: cssVar('--primary'), bad: cssVar('--bad') };
    const n = data.strokes.length;
    const s = st.current;
    Object.assign(s, { cur: 0, mistakes: 0, hints: 0, missesHere: 0, t0: performance.now(), drawing: false, busy: false, done: false, penSeen: false });
    const tracker = new InkTracker({ size, style: settings.ink, sensitivity: settings.pressure });
    const committed: InkPoint[][] = [];
    // smaller pads and early rounds are judged a little more loosely
    const leniency = (size < 300 ? 1.2 : 1) * (round === 'trace' ? 1.1 : 1);

    const paintBg = () => {
      bg.clearRect(0, 0, size, size);
      drawGrid(bg, size, settings.grid, col.grid, col.soft);
      const show = ghostStrokes(round, n);
      if (show.length) {
        bg.save(); T.apply(bg); bg.fillStyle = col.ghost;
        for (const i of show) bg.fill(strokePath(data.strokes[i]));
        bg.restore();
      }
    };
    const paintLiveIdle = () => {
      live.clearRect(0, 0, size, size);
      // in the trace round, a dot marks where the next stroke starts
      if (round === 'trace' && s.cur < n) {
        const [x, y] = T.toCanvas(data.medians[s.cur][0]);
        live.fillStyle = col.accent; live.beginPath(); live.arc(x, y, Math.max(4, size / 60), 0, Math.PI * 2); live.fill();
      }
    };
    paintBg(); ink.clearRect(0, 0, size, size); paintLiveIdle();

    /** Animate one stroke being written, in the accent colour, then fade it. */
    const animateStroke = (k: number, keep = false) => new Promise<void>((resolve) => {
      cancelAnimationFrame(s.anim);
      const med = data.medians[k];
      const dur = 650, t0 = performance.now();
      const frame = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        live.clearRect(0, 0, size, size);
        live.save(); T.apply(live); live.clip(strokePath(data.strokes[k]));
        live.strokeStyle = keep ? col.ink : col.accent; live.lineWidth = 220; live.lineCap = 'round'; live.lineJoin = 'round';
        // draw the median up to p of its length
        let total = 0; for (let i = 1; i < med.length; i++) total += Math.hypot(med[i][0] - med[i - 1][0], med[i][1] - med[i - 1][1]);
        let left = total * p;
        live.beginPath(); live.moveTo(med[0][0], med[0][1]);
        for (let i = 1; i < med.length && left > 0; i++) {
          const d = Math.hypot(med[i][0] - med[i - 1][0], med[i][1] - med[i - 1][1]);
          const t = Math.min(1, left / d);
          live.lineTo(med[i - 1][0] + t * (med[i][0] - med[i - 1][0]), med[i - 1][1] + t * (med[i][1] - med[i - 1][1]));
          left -= d;
        }
        live.stroke(); live.restore();
        if (p < 1) s.anim = requestAnimationFrame(frame);
        else if (keep) { ink.save(); T.apply(ink); ink.fillStyle = col.ink; ink.fill(strokePath(data.strokes[k])); ink.restore(); paintLiveIdle(); resolve(); }
        else setTimeout(() => { paintLiveIdle(); resolve(); }, 450);
      };
      s.anim = requestAnimationFrame(frame);
    });

    const fadeOut = (pts: InkPoint[]) => {
      const t0 = performance.now();
      const frame = (now: number) => {
        const a = 1 - (now - t0) / 380;
        live.clearRect(0, 0, size, size);
        if (a <= 0) { paintLiveIdle(); return; }
        live.globalAlpha = a; drawInk(live, pts, col.bad, settings.ink, true); live.globalAlpha = 1;
        s.anim = requestAnimationFrame(frame);
      };
      s.anim = requestAnimationFrame(frame);
    };

    const finishStroke = async () => {
      const pts = tracker.pts.slice();
      const verdict = matchStroke(pts.map((p) => T.toData([p.x, p.y] as Pt)), data, s.cur, leniency);
      if (verdict === 'ok') {
        live.clearRect(0, 0, size, size);
        drawInk(ink, pts, col.ink, settings.ink, true);
        committed.push(pts);
        s.cur++; s.missesHere = 0;
        cb.current.onStroke?.(s.cur, n);
        if (s.cur >= n) {
          s.done = true;
          cb.current.onComplete({ mistakes: s.mistakes, hints: s.hints, ms: performance.now() - s.t0, snapshot: inkRef.current!.toDataURL('image/png') });
        } else paintLiveIdle();
        return;
      }
      s.mistakes++; s.missesHere++;
      cb.current.onMiss?.(verdict, s.missesHere);
      fadeOut(pts);
      if (s.missesHere === 2) { s.busy = true; await new Promise((r) => setTimeout(r, 400)); await animateStroke(s.cur); s.busy = false; }
      else if (s.missesHere >= 4) {
        // stuck: write it for them (counts as a hint) and move on
        s.busy = true; s.hints++; await new Promise((r) => setTimeout(r, 400)); await animateStroke(s.cur, true); s.busy = false;
        s.cur++; s.missesHere = 0; cb.current.onStroke?.(s.cur, n);
        if (s.cur >= n) { s.done = true; cb.current.onComplete({ mistakes: s.mistakes, hints: s.hints, ms: performance.now() - s.t0, snapshot: inkRef.current!.toDataURL('image/png') }); }
      }
    };

    const cv = liveRef.current!;
    const pos = (e: PointerEvent): [number, number] => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * (size / r.width), (e.clientY - r.top) * (size / r.height)]; };
    const accept = (e: PointerEvent) => {
      if (e.pointerType === 'pen') s.penSeen = true;
      if (e.pointerType === 'touch' && (settings.stylusOnly || s.penSeen)) return false; // palm rejection
      return !s.done && !s.busy;
    };
    const down = (e: PointerEvent) => {
      if (!accept(e) || s.drawing) return;
      e.preventDefault();
      cancelAnimationFrame(s.anim); paintLiveIdle(); live.clearRect(0, 0, size, size);
      try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic or already gone */ }
      s.drawing = true;
      const [x, y] = pos(e); tracker.start(e, x, y);
      drawInk(live, tracker.pts, col.ink, settings.ink);
    };
    const move = (e: PointerEvent) => {
      if (!s.drawing) return;
      e.preventDefault();
      const evs = e.getCoalescedEvents?.() ?? [];
      let changed = false;
      for (const ce of evs.length ? evs : [e]) { const [x, y] = pos(ce); changed = tracker.add(ce, x, y) || changed; }
      if (changed) { live.clearRect(0, 0, size, size); drawInk(live, tracker.pts, col.ink, settings.ink); }
    };
    const up = (e: PointerEvent) => {
      if (!s.drawing) return;
      s.drawing = false;
      try { cv.releasePointerCapture(e.pointerId); } catch { /* already released */ }
      void finishStroke();
    };
    const noTouchScroll = (e: TouchEvent) => e.preventDefault();
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('touchstart', noTouchScroll, { passive: false });
    cv.addEventListener('touchmove', noTouchScroll, { passive: false });

    api?.({
      hint() { if (s.done || s.busy) return; s.hints++; s.busy = true; void animateStroke(s.cur).then(() => { s.busy = false; }); },
      restart() {
        cancelAnimationFrame(s.anim);
        Object.assign(s, { cur: 0, mistakes: 0, hints: 0, missesHere: 0, t0: performance.now(), drawing: false, busy: false, done: false });
        committed.length = 0; ink.clearRect(0, 0, size, size); paintLiveIdle(); cb.current.onStroke?.(0, n);
      },
    });

    return () => {
      cancelAnimationFrame(s.anim);
      cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up);
      cv.removeEventListener('touchstart', noTouchScroll); cv.removeEventListener('touchmove', noTouchScroll);
    };
  }, [data, size, round, settings.grid, settings.ink, settings.pressure, settings.stylusOnly]);

  return (
    <div class="pad" style={{ width: `${size}px`, height: `${size}px` }}>
      <canvas ref={bgRef} aria-hidden="true" />
      <canvas ref={inkRef} aria-hidden="true" />
      <canvas ref={liveRef} class="pad-input" role="img" aria-label="Writing area: write the character stroke by stroke" />
    </div>
  );
}
