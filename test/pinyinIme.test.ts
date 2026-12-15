import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildCourse } from '../src/core/course';
import { buildIme, candidates, spells, typedCorrect } from '../src/core/pinyinIme';

const load = (f: string) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url), 'utf8'));
const course = buildCourse({ words: load('words.json'), lessons: load('lessons.json'), chars: load('chars.json'), sentences: load('sentences.json') });
const ime = buildIme(course);
const top = (s: string, n = 3) => candidates(ime, s).slice(0, n).map((c) => c.h);

describe('pinyin input', () => {
  it('spells with or without tones', () => {
    expect(spells('nihao', 'ni3hao3')).toBe(true);
    expect(spells('ni3hao3', 'ni3hao3')).toBe(true);
    expect(spells('ni3hao', 'ni3hao3')).toBe(true);
    expect(spells('ni2hao', 'ni3hao3')).toBe(false);
    expect(spells('xiexie', 'xie4xie5')).toBe(true);
  });
  it('nihao, ni3hao3 and nh all offer 你好', () => {
    expect(top('nihao')).toContain('你好');
    expect(top('ni3hao3')[0]).toBe('你好');
    expect(top('nh', 12)).toContain('你好');
  });
  it('tones narrow the choice', () => {
    expect(top('ma3', 5)).toContain('马');
    expect(top('ma3', 30)).not.toContain('妈');
  });
  it('a longer buffer offers its first word with the rest left over', () => {
    const c = candidates(ime, 'woshixuesheng');
    expect(c.some((x) => x.h === '我' && x.consumed === 2)).toBe(true);
    expect(candidates(ime, 'xuesheng')[0].h).toBe('学生');
  });
  it('ü can be typed as v', () => {
    expect(top('lvse', 5)).toContain('绿色');
    expect(top('nü3', 5)).toContain('女');
  });
  it('checks answers ignoring punctuation', () => {
    expect(typedCorrect('我是学生', ['我是学生。'])).toBe(true);
    expect(typedCorrect('我是学', ['我是学生。'])).toBe(false);
  });
});

import { buildMockExam, buildWeeklyTest } from '../src/core/testBuilder';
import { exerciseFor } from '../src/core/exercises';
describe('typing in tests and reviews', () => {
  const prefs = { speaking: true, listening: true, typing: true };
  it('HSK 3+ level tests have sentence typing, HSK 1 does not', () => {
    expect(buildMockExam(course, {}, 3, Date.now(), prefs).filter((i) => i.ex.type === 'type').length).toBe(5);
    expect(buildMockExam(course, {}, 1, Date.now(), prefs).filter((i) => i.ex.type === 'type').length).toBe(0);
    expect(buildMockExam(course, {}, 4, Date.now(), { ...prefs, typing: false }).filter((i) => i.ex.type === 'type').length).toBe(0);
  });
  it('weekly tests type words only once HSK 3 has started', () => {
    expect(buildWeeklyTest(course, {}, 30, 5, Date.now(), prefs).some((i) => i.ex.type === 'type')).toBe(false);
    expect(buildWeeklyTest(course, {}, 120, 20, Date.now(), prefs).some((i) => i.ex.type === 'type')).toBe(true);
  });
  it('word reviews rotate into typing unless it is turned off', () => {
    const card = (turn: number) => ({ due: 0, stability: 5, difficulty: 5, elapsed_days: 0, scheduled_days: 0, learning_steps: 0, reps: 3, lapses: 0, state: 2, added: 0, turn });
    const types = (p: typeof prefs) => Array.from({ length: 10 }, (_, t) => exerciseFor(course, 'w:1', card(t) as never, new Set([1]), p).type);
    expect(types(prefs)).toContain('type');
    expect(types({ ...prefs, typing: false })).not.toContain('type');
  });
});
