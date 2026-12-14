import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { dayStatus, parseDay, projectedFinish, expectedLessonsByDay, TARGET_END, weekOfLesson } from '../src/core/schedule';
import { buildCourse } from '../src/core/course';

const lessons = JSON.parse(fs.readFileSync('public/data/lessons.json', 'utf8'));
const words = JSON.parse(fs.readFileSync('public/data/words.json', 'utf8'));
const plan = { startDay: parseDay('2026-12-14'), totalLessons: lessons.length };

describe('course data', () => {
  it('has the 2025 syllabus counts', () => {
    const count = (l: number) => words.filter((w: { l: number }) => w.l === l).length;
    expect([1, 2, 3, 4, 5].map(count)).toEqual([300, 200, 500, 1000, 1600]);
    expect(lessons.length).toBe(288);
    expect(new Set(lessons.flatMap((l: { w: number[] }) => l.w)).size).toBe(3600);
  });
  it('every grammar point lands in a lesson of its level', () => {
    const c = buildCourse({ words, lessons, chars: {}, sentences: {} });
    for (const l of c.lessons) for (const g of l.g ?? []) expect(c.grammarById.get(g)!.level).toBe(l.l);
    expect(c.lessons.flatMap((l) => l.g ?? []).length).toBe(c.grammar.length);
  });
});

describe('schedule', () => {
  it('finishes all lessons before the target date when on pace', () => {
    expect(projectedFinish(plan, plan.startDay, 0)).toBeLessThanOrEqual(parseDay(TARGET_END));
    expect(weekOfLesson(288)).toBe(48);
  });
  it('day 1 expects 1 lesson; day 7 is a test day', () => {
    expect(expectedLessonsByDay(0, 288)).toBe(1);
    const d7 = dayStatus(plan, plan.startDay + 6, 6, new Set(), lessons);
    expect(d7.isTestDay).toBe(true);
    expect(d7.pendingTests).toEqual([1]);
    expect(d7.behind).toBe(0);
  });
  it('tracks being behind and keeps missed tests pending', () => {
    const s = dayStatus(plan, plan.startDay + 15, 4, new Set(), lessons);
    expect(s.week).toBe(3);
    expect(s.behind).toBe(13 - 4); // 13 lessons were due before today
    expect(s.pendingTests).toEqual([1]); // week 2 not unlocked until you've studied its lessons
  });
  it('unlocks a week test early when its lessons are done', () => {
    expect(dayStatus(plan, plan.startDay + 3, 6, new Set(), lessons).pendingTests).toEqual([1]);
  });
  it('enters the review phase after the last lesson', () => {
    expect(dayStatus(plan, plan.startDay + 340, 288, new Set(), lessons).phase).toBe('review');
  });
});

describe('pace label', () => {
  it("doing today's lesson is on plan, not ahead", () => {
    expect(dayStatus(plan, plan.startDay, 1, new Set(), lessons).behind).toBe(0);
    expect(dayStatus(plan, plan.startDay, 3, new Set(), lessons).behind).toBe(-2);
    expect(dayStatus(plan, plan.startDay, 0, new Set(), lessons).behind).toBe(0);
    expect(dayStatus(plan, plan.startDay + 2, 0, new Set(), lessons).behind).toBe(2);
  });
});
