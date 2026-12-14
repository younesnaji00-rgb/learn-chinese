import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { matchStroke } from '../src/writing/matcher';
import type { CharData, Pt } from '../src/writing/geometry';
import { rng } from '../src/core/exercises';

const data = (c: string) => JSON.parse(readFileSync(new URL(`../public/strokes/${c}.json`, import.meta.url), 'utf8')) as CharData;
/** A hand-drawn version of a median: densified, wobbly, slightly shifted. */
function wobbly(m: Pt[], seed: number, amp = 25, shift: Pt = [0, 0]): Pt[] {
  const r = rng(seed), out: Pt[] = [];
  for (let i = 0; i < m.length - 1; i++) for (let t = 0; t < 1; t += 0.2) out.push([m[i][0] + t * (m[i + 1][0] - m[i][0]), m[i][1] + t * (m[i + 1][1] - m[i][1])]);
  out.push(m[m.length - 1]);
  return out.map(([x, y]) => [x + shift[0] + (r() - 0.5) * amp, y + shift[1] + (r() - 0.5) * amp]);
}

describe('stroke matcher', () => {
  for (const c of ['永', '我', '的', '口', '十', '熟']) {
    const d = data(c);
    it(`${c}: each stroke drawn by hand is accepted`, () => {
      d.medians.forEach((m, i) => expect(matchStroke(wobbly(m, i + 1, 30, [20, -15]), d, i), `${c} stroke ${i}`).toBe('ok'));
    });
    it(`${c}: reversed strokes are caught`, () => {
      d.medians.forEach((m, i) => { if (m.length > 3 && Math.hypot(m[0][0] - m.at(-1)![0], m[0][1] - m.at(-1)![1]) > 150) expect(matchStroke(wobbly([...m].reverse(), i), d, i), `${c} stroke ${i}`).toBe('wrong-direction'); });
    });
  }
  it('a later stroke is reported as wrong order', () => {
    const d = data('十');
    expect(matchStroke(wobbly(d.medians[1], 3), d, 0)).toBe('wrong-order');
  });
  it('a scribble is rejected', () => {
    const d = data('我');
    const r = rng(9);
    const scribble: Pt[] = Array.from({ length: 30 }, () => [r() * 1024, r() * 1024 - 124]);
    expect(matchStroke(scribble, d, 0)).toBe('wrong-shape');
  });
  it('a stroke in the wrong place is rejected', () => {
    const d = data('口');
    expect(matchStroke(wobbly(d.medians[0], 2, 10, [450, 0]), d, 0)).not.toBe('ok');
  });
});
