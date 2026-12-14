// Offline tone analysis: YIN pitch tracking + a heuristic Mandarin tone classifier.
// No network needed. Heuristic by nature; good at clear citation-form tones.

export interface PitchFrame { t: number; f0: number | null; rms: number }

/** YIN fundamental-frequency estimate for one frame. Returns null when unvoiced. */
export function yin(frame: Float32Array, sampleRate: number, minF = 70, maxF = 500, threshold = 0.15): number | null {
  const maxTau = Math.min(Math.floor(sampleRate / minF), Math.floor(frame.length / 2));
  const minTau = Math.floor(sampleRate / maxF);
  const d = new Float32Array(maxTau + 1);
  const W = frame.length - maxTau;
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < W; i++) { const x = frame[i] - frame[i + tau]; sum += x * x; }
    d[tau] = sum;
  }
  // cumulative mean normalized difference
  let running = 0;
  const cmnd = new Float32Array(maxTau + 1);
  cmnd[0] = 1;
  for (let tau = 1; tau <= maxTau; tau++) { running += d[tau]; cmnd[tau] = running ? (d[tau] * tau) / running : 1; }
  let tau = -1;
  for (let t = minTau; t <= maxTau; t++) {
    if (cmnd[t] < threshold) { while (t + 1 <= maxTau && cmnd[t + 1] < cmnd[t]) t++; tau = t; break; }
  }
  if (tau < 0) return null;
  // parabolic interpolation
  const a = cmnd[tau - 1] ?? cmnd[tau], b = cmnd[tau], c = cmnd[tau + 1] ?? cmnd[tau];
  const shift = (a - c) / (2 * (a - 2 * b + c) || 1);
  return sampleRate / (tau + (Number.isFinite(shift) ? shift : 0));
}

/** Pitch track with 40 ms windows every 10 ms. */
export function track(samples: Float32Array, sampleRate: number): PitchFrame[] {
  const win = Math.round(sampleRate * 0.04), hop = Math.round(sampleRate * 0.01);
  const frames: PitchFrame[] = [];
  let peak = 0;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
  for (let start = 0; start + win <= samples.length; start += hop) {
    const f = samples.subarray(start, start + win);
    let e = 0;
    for (let i = 0; i < f.length; i++) e += f[i] * f[i];
    const rms = Math.sqrt(e / f.length);
    const voicedEnough = rms > Math.max(0.01, peak * 0.06);
    frames.push({ t: start / sampleRate, f0: voicedEnough ? yin(f, sampleRate) : null, rms });
  }
  return cleanTrack(frames);
}

/** Remove octave jumps and single-frame blips. */
function cleanTrack(fr: PitchFrame[]): PitchFrame[] {
  const out = fr.map((f) => ({ ...f }));
  for (let i = 1; i < out.length - 1; i++) {
    const p = out[i - 1].f0, c = out[i].f0, n = out[i + 1].f0;
    if (c && !p && !n) out[i].f0 = null;
    if (c && p && n) {
      const r = c / ((p + n) / 2);
      if (r > 1.7 || r < 0.6) out[i].f0 = (p + n) / 2;
    }
  }
  return out;
}

export const semitones = (f: number, ref: number) => 12 * Math.log2(f / ref);

function median(a: number[]) { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; }

/** Split a track into `n` syllable contours (arrays of f0 in Hz). */
export function segmentSyllables(frames: PitchFrame[], n: number): number[][] {
  const runs: number[][] = [];
  let cur: number[] = [], gap = 0;
  for (const f of frames) {
    if (f.f0) { cur.push(f.f0); gap = 0; }
    else if (cur.length && ++gap > 4) { if (cur.length >= 5) runs.push(cur); cur = []; }
  }
  if (cur.length >= 5) runs.push(cur);
  if (!runs.length) return [];
  if (runs.length === n) return runs;
  // otherwise split all voiced frames into n equal parts (good enough for connected 2–3 syllable words)
  const all = runs.flat();
  return Array.from({ length: n }, (_, i) => all.slice(Math.floor((i * all.length) / n), Math.floor(((i + 1) * all.length) / n))).filter((c) => c.length >= 3);
}

export interface ToneGuess { tone: number; confidence: number; scores: Record<number, number> }

/**
 * Classify one syllable's contour. `contour` in Hz, `speakerRef` = the speaker's median f0 (Hz).
 * Works in semitones so it's the same for low and high voices.
 */
export function classifyTone(contour: number[], speakerRef: number): ToneGuess {
  const st = contour.map((f) => semitones(f, speakerRef));
  // smooth
  const sm = st.map((_, i) => { const w = st.slice(Math.max(0, i - 2), i + 3); return w.reduce((a, b) => a + b, 0) / w.length; });
  const k = Math.max(1, Math.floor(sm.length * 0.2));
  const start = avg(sm.slice(0, k)), end = avg(sm.slice(-k)), mean = avg(sm);
  let minI = 0; sm.forEach((v, i) => { if (v < sm[minI]) minI = i; });
  const min = sm[minI], minPos = minI / Math.max(1, sm.length - 1);
  const delta = end - start, range = Math.max(...sm) - min;
  const dur = contour.length; // frames of 10 ms

  const s: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  // T1 high level
  s[1] = gauss(delta, 0, 1.5) * gauss(range, 0, 2.5) * sigmoid(mean + 1.5, 1.2);
  // T2 rising, low point early
  // (a real 2nd tone may dip slightly first; a deep early dip means 3rd tone)
  s[2] = sigmoid(delta - 2, 0.8) * (minPos < 0.5 ? 1 : 0.4) * sigmoid(1.8 - (start - min), 0.4);
  // T3 low, or dipping in the middle
  const dip = Math.min(start - min, end - min);
  s[3] = Math.max(sigmoid(-mean - 2, 1) * gauss(delta, 0, 3), sigmoid(dip - 1.5, 0.6) * (minPos > 0.2 && minPos < 0.85 ? 1 : 0.3)) * (0.7 + 0.3 * sigmoid(-mean - 1, 1.5));
  // T4 falling
  s[4] = sigmoid(-delta - 2.5, 0.8) * (start >= mean - 0.5 ? 1 : 0.6);
  // neutral: short and unremarkable
  s[5] = dur < 14 ? 0.35 * gauss(range, 0, 3) : 0.02;
  const total = Object.values(s).reduce((a, b) => a + b, 0) || 1;
  let tone = 1; for (const t of [2, 3, 4, 5]) if (s[t] > s[tone]) tone = t;
  return { tone, confidence: s[tone] / total, scores: s };
}

const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const gauss = (x: number, mu: number, sd: number) => Math.exp(-((x - mu) ** 2) / (2 * sd * sd));
const sigmoid = (x: number, scale: number) => 1 / (1 + Math.exp(-x / scale));

/** The tones you should actually hear: third-tone sandhi and 一/不 changes applied. */
export function surfaceTones(pn: string, hanzi: string): number[] {
  const tones = pn.split(/\s+/).map((s) => +s.slice(-1) || 5);
  const chars = [...hanzi];
  for (let i = 0; i < tones.length - 1; i++) {
    const next = tones[i + 1];
    if (tones[i] === 3 && next === 3) tones[i] = 2;
    if (chars[i] === '不' && next === 4) tones[i] = 2;
    if (chars[i] === '一' && chars.length > 1) tones[i] = next === 4 ? 2 : next === 5 ? tones[i] : 4;
  }
  return tones;
}

export interface ToneReport { expected: number[]; heard: ToneGuess[]; correct: boolean[]; speakerRef: number; frames: PitchFrame[] }

/** Analyse a recording of a word. `speakerRef` is the stored median pitch of the learner's voice (0 = estimate). */
export function analyseTones(samples: Float32Array, sampleRate: number, pn: string, hanzi: string, speakerRef = 0): ToneReport {
  const frames = track(samples, sampleRate);
  const expected = surfaceTones(pn, hanzi);
  const voiced = frames.filter((f) => f.f0).map((f) => f.f0!);
  // for a single syllable, the word's own median says nothing about level: fall back on the stored voice median
  const ref = speakerRef || median(voiced) || 150;
  const segs = segmentSyllables(frames, expected.length);
  const heard = segs.map((c) => classifyTone(c, ref));
  const correct = expected.map((t, i) => !!heard[i] && (t === 5 || heard[i].tone === t || (t === 3 && heard[i].tone === 2 && i === expected.length - 1 && false)));
  return { expected, heard, correct, speakerRef: median(voiced) || ref, frames };
}
