import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildCourse } from '../src/core/course';
import { buildPuzzle, bankOf, isCorrect, segment } from '../src/core/grammarPuzzle';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../public/data/${f}.json`, import.meta.url), 'utf8'));
const course = buildCourse({ words: load('words'), lessons: load('lessons'), chars: load('chars'), sentences: load('sentences') });

describe('grammar puzzles', () => {
  it('segments into known words', () => {
    expect(segment('我不是医生', 1, course)).toEqual(['我', '不', '是', '医生']);
  });
  it('every drill of every point makes a solvable puzzle', () => {
    let n = 0;
    for (const g of course.grammar) g.drills.forEach((_, i) => {
      const p = buildPuzzle(g, i, course);
      const where = `${g.id} drill ${i}`;
      expect(p.tiles.length, where).toBeGreaterThanOrEqual(2);
      expect(isCorrect(p, p.tiles), where).toBe(true);
      for (const d of p.distractors) expect(p.answers.some((a) => a.includes(d)), `${where} distractor ${d}`).toBe(false);
      const bank = bankOf(p, 7);
      expect(bank.length).toBe(p.tiles.length + p.distractors.length);
      expect(bank.slice(0, p.tiles.length).join(''), where).not.toBe(p.tiles.join(''));
      n++;
    });
    expect(n).toBe(371);
  });
  it('fill drills hide the answer among real distractors', () => {
    const g = course.grammar.find((x) => x.drills.some((d) => d.type === 'fill'))!;
    const i = g.drills.findIndex((d) => d.type === 'fill');
    const p = buildPuzzle(g, i, course);
    expect(p.distractors.length).toBeGreaterThan(0);
  });
});
