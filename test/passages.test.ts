import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildCourse } from '../src/core/course';
import { buildMockExam, buildWeeklyTest, scoreTest } from '../src/core/testBuilder';
import { passagePractice, passageProgress } from '../src/core/session';
import { dueCards, introduce } from '../src/core/srs';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const course = buildCourse({ words: load('words.json'), lessons: load('lessons.json'), chars: load('chars.json'), sentences: load('sentences.json') });
const prefs = { speaking: true, listening: true };

describe('passages', () => {
  it('loads all levels and unlocks each after its characters are taught', () => {
    expect(course.passages.length).toBe(54);
    const taught = new Map<string, number>();
    for (const l of course.lessons) for (const c of l.c) if (!taught.has(c)) taught.set(c, l.n);
    for (const p of course.passages) {
      const lv = course.lessons.filter((l) => l.l === p.level);
      expect(p.unlock).toBeGreaterThanOrEqual(lv[0].n);
      expect(p.unlock).toBeLessThanOrEqual(lv[lv.length - 1].n);
      for (const c of p.lines.join('')) if (taught.has(c) && course.chars[c].l === p.level) expect(taught.get(c)!).toBeLessThanOrEqual(p.unlock);
    }
    // some HSK 1 passages open before the level ends
    expect(course.passages.filter((p) => p.level === 1 && p.unlock < 50).length).toBeGreaterThan(0);
  });
  it('weekly test includes one unlocked passage, mock exam includes four', () => {
    const t = buildWeeklyTest(course, {}, 60, 10, Date.now(), prefs, 40);
    const ps = t.filter((i) => i.ex.type === 'passage');
    expect(t.length).toBe(40);
    expect(ps.length).toBe(1);
    const mock = buildMockExam(course, {}, 3, Date.now(), prefs).filter((i) => i.ex.type === 'passage');
    expect(mock.map((i) => i.ex.skill).sort()).toEqual(['listening', 'listening', 'reading', 'reading']);
  });
  it('dialogues become reading when listening is off', () => {
    const mock = buildMockExam(course, {}, 2, Date.now(), { speaking: true, listening: false }).filter((i) => i.ex.type === 'passage');
    expect(mock.every((i) => i.ex.skill === 'reading')).toBe(true);
  });
  it('scores each passage question as one mark', () => {
    const items = buildMockExam(course, {}, 1, Date.now(), prefs).slice(0, 2);
    const r = scoreTest({ kind: 'mock', week: 1 }, [items[0], { ex: { type: 'passage', cardId: 'p:p1-01', passageId: 'p1-01', skill: 'listening' } }], [true, false], 0, [undefined, { right: 1, total: 3 }]);
    expect(r.score).toBe(50);
    expect(r.bySkill.listening).toEqual({ right: 2, total: 4 });
  });
  it('practice and progress; passage cards never come up as due flashcards', () => {
    const blocked = passagePractice(course, {}, 1, 0, prefs);
    expect('blocked' in blocked).toBe(true);
    const ok = passagePractice(course, {}, 1, 300, prefs);
    expect('steps' in ok && ok.steps.length).toBe(3);
    const deck = introduce({}, ['p:p1-01', 'w:1'], 0);
    expect(dueCards(deck, Date.now())).toEqual(['w:1']);
    expect(passageProgress(course, { 'p:p1-01': { ...deck['p:p1-01'], skills: { reading: 1 } } }, 1, 300).done).toBe(1);
  });
});
