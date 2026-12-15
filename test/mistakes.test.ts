import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildCourse } from '../src/core/course';
import { introduce, review, creditSkill, Rating } from '../src/core/srs';
import { mistakes, mistakesDrill } from '../src/core/mistakes';
import { mergeDecks } from '../src/core/merge';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const course = buildCourse({ words: load('words.json'), lessons: load('lessons.json'), chars: load('chars.json'), sentences: load('sentences.json') });
const DAY = 86_400_000;
const t0 = Date.UTC(2027, 0, 1);

describe('mistakes notebook', () => {
  it('collects cards missed twice, ranked by how often and how recently', () => {
    let d = introduce({}, ['w:1', 'w:2', 'c:的'], t0);
    d = review(d, 'w:1', Rating.Again, t0, 'listening');
    d = review(d, 'w:1', Rating.Good, t0 + DAY, 'reading');
    d = review(d, 'w:1', Rating.Again, t0 + 2 * DAY, 'listening');
    d = review(d, 'c:的', Rating.Again, t0, 'writing');
    d = review(d, 'c:的', Rating.Again, t0 + DAY, 'writing');
    d = review(d, 'w:2', Rating.Good, t0, 'reading');
    const m = mistakes(d, t0 + 3 * DAY);
    expect(m.map((x) => x.id)).toEqual(['w:1', 'c:的']);
    expect(m[0].skill).toBe('listening');
    // old mistakes drop out after 60 days
    expect(mistakes(d, t0 + 70 * DAY)).toEqual([]);
  });
  it('two right answers in a row clear a mistake; a new miss brings it back', () => {
    let d = introduce({}, ['w:1'], t0);
    d = review(d, 'w:1', Rating.Again, t0, 'reading');
    d = review(d, 'w:1', Rating.Again, t0 + 1000, 'reading');
    d = review(d, 'w:1', Rating.Good, t0 + DAY, 'reading');
    expect(mistakes(d, t0 + DAY).length).toBe(1);
    d = creditSkill(d, 'w:1', 'reading', t0 + 2 * DAY);
    expect(mistakes(d, t0 + 2 * DAY).length).toBe(0);
    d = review(d, 'w:1', Rating.Again, t0 + 3 * DAY, 'reading');
    expect(mistakes(d, t0 + 3 * DAY).length).toBe(1);
  });
  it('drills each mistake in the skill it was missed in', () => {
    let d = introduce({}, ['w:1', 'w:2', 'c:的'], t0);
    for (const [id, s] of [['w:1', 'listening'], ['w:2', 'writing'], ['c:的', 'writing']] as const) { d = review(d, id, Rating.Again, t0, s); d = review(d, id, Rating.Again, t0 + 1, s); }
    const spec = mistakesDrill(course, d, mistakes(d, t0 + DAY), { speaking: true, listening: true, typing: true }, t0);
    const types = Object.fromEntries(spec.steps.map((s) => s.t === 'ex' ? [s.ex.cardId, s.ex.type] : ['', '']));
    expect(types['w:2']).toBe('type');
    expect(['tone', 'listen']).toContain(types['w:1']);
    expect(types['c:的']).toBe('write');
  });
  it('sync keeps the latest miss and clear on both devices', () => {
    let a = introduce({}, ['w:1'], t0);
    a = review(a, 'w:1', Rating.Again, t0, 'reading'); a = review(a, 'w:1', Rating.Again, t0 + 1, 'reading');
    let b = review(a, 'w:1', Rating.Good, t0 + DAY, 'reading'); b = review(b, 'w:1', Rating.Good, t0 + 2 * DAY, 'reading');
    const m = mergeDecks(a, b);
    expect(mistakes(m, t0 + 3 * DAY)).toEqual([]);
    expect(m['w:1'].missBy?.reading).toBe(2);
  });
});
