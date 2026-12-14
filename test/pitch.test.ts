import { describe, it, expect } from 'vitest';
import { yin, classifyTone, analyseTones, surfaceTones } from '../src/speech/pitch';

const SR = 16000;
/** Synthesize a voiced vowel-like tone following an f0 contour function over `dur` seconds. */
function synth(f0: (x: number) => number, dur = 0.4, sr = SR) {
  const n = Math.floor(dur * sr), out = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const f = f0(i / n);
    ph += (2 * Math.PI * f) / sr;
    out[i] = 0.5 * Math.sin(ph) + 0.25 * Math.sin(2 * ph) + 0.12 * Math.sin(3 * ph);
  }
  return out;
}
const silence = (s: number) => new Float32Array(Math.floor(s * SR));
const concat = (...a: Float32Array[]) => { const o = new Float32Array(a.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of a) { o.set(x, p); p += x.length; } return o; };

// contours for a speaker with a 150 Hz median voice
const ST = (s: number) => 150 * 2 ** (s / 12);
const T = {
  1: (x: number) => ST(4),
  2: (x: number) => ST(-1 + 6 * x),
  3: (x: number) => ST(-3 - 4 * Math.sin(Math.PI * Math.min(1, x * 1.3)) + (x > 0.7 ? 5 * (x - 0.7) : 0)),
  4: (x: number) => ST(6 - 10 * x),
};

describe('yin', () => {
  it('finds f0 of a harmonic signal within 2%', () => {
    for (const f of [110, 180, 260]) {
      const s = synth(() => f, 0.04);
      expect(Math.abs(yin(s, SR)! - f) / f).toBeLessThan(0.02);
    }
  });
  it('returns null on noise-free silence', () => expect(yin(new Float32Array(640), SR)).toBeNull());
});

describe('classifyTone', () => {
  for (const t of [1, 2, 3, 4] as const) {
    it(`recognizes synthetic tone ${t}`, () => {
      const contour = Array.from({ length: 35 }, (_, i) => T[t](i / 34));
      expect(classifyTone(contour, 150).tone).toBe(t);
    });
  }
});

describe('analyseTones', () => {
  it('reads a two-syllable 4-3 word (电脑)', () => {
    const audio = concat(silence(0.1), synth(T[4], 0.3), silence(0.08), synth(T[3], 0.35), silence(0.1));
    const r = analyseTones(audio, SR, 'dian4 nao3', '电脑', 150);
    expect(r.heard.map((h) => h.tone)).toEqual([4, 3]);
    expect(r.correct).toEqual([true, true]);
  });
  it('reads a 1-2 word (中国)', () => {
    const audio = concat(silence(0.1), synth(T[1], 0.3), silence(0.08), synth(T[2], 0.35));
    expect(analyseTones(audio, SR, 'zhong1 guo2', '中国', 150).correct).toEqual([true, true]);
  });
});

describe('surfaceTones', () => {
  it('applies 3-3 sandhi and 不/一 changes', () => {
    expect(surfaceTones('ni3 hao3', '你好')).toEqual([2, 3]);
    expect(surfaceTones('bu4 shi4', '不是')).toEqual([2, 4]);
    expect(surfaceTones('yi1 ge4', '一个')).toEqual([2, 4]);
    expect(surfaceTones('yi1 qi3', '一起')).toEqual([4, 3]);
  });
});

describe('classifyTone robustness (realistic variants)', () => {
  const cases: [string, number, (x: number) => number, number][] = [
    ['T1 slight drift down', 1, (x) => ST(4 - 0.8 * x), 150],
    ['T2 with small initial dip', 2, (x) => ST(x < 0.2 ? 0 - 2 * x : -0.4 + 6 * (x - 0.2)), 150],
    ['T3 half third (low, no rise)', 3, (x) => ST(-4 - 2 * x), 150],
    ['T4 short sharp fall', 4, (x) => ST(5 - 9 * x), 150],
    ['T1 female voice', 1, (x) => 230 * 2 ** (3 / 12), 230],
    ['T4 low male voice', 4, (x) => 105 * 2 ** ((5 - 9 * x) / 12), 105],
  ];
  for (const [name, tone, f, ref] of cases) {
    it(name, () => {
      const contour = Array.from({ length: 30 }, (_, i) => f(i / 29));
      expect(classifyTone(contour, ref).tone).toBe(tone);
    });
  }
});
