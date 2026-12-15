import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { paceFor, parseDay, dayStatus, expectedLessonsByDay, levelEndLessons, EXAM_BUFFER_DAYS } from '../src/core/schedule';
import { mergeStates } from '../src/core/merge';
import { defaultState } from '../src/core/store';

const lessons = JSON.parse(readFileSync(new URL('../public/data/lessons.json', import.meta.url), 'utf8'));
const plan = { startDay: parseDay('2027-01-04'), totalLessons: lessons.length };
const ends = levelEndLessons(lessons);

describe('exam dates', () => {
  it('without dates the pace is the normal 6 a week', () => {
    const { pace, exams } = paceFor(plan, lessons, undefined, plan.startDay, 0);
    expect(exams).toEqual([]);
    for (const d of [0, 10, 100]) expect(pace(d)).toBe(expectedLessonsByDay(d, plan.totalLessons));
  });
  it('an early exam pulls its level forward to finish 3 weeks before', () => {
    // normal pace ends HSK 2 in week 8; an exam on 15 Feb means finishing by 25 Jan
    const exam = '2027-02-15';
    const { pace, exams } = paceFor(plan, lessons, { 2: exam }, plan.startDay, 0);
    const finishBy = parseDay(exam) - EXAM_BUFFER_DAYS - plan.startDay;
    expect(pace(finishBy)).toBe(ends.get(2));
    expect(pace(finishBy)).toBeGreaterThan(expectedLessonsByDay(finishBy, plan.totalLessons));
    expect(exams[0]).toMatchObject({ level: 2, status: 'tight' });
    expect(exams[0].perDay).toBeGreaterThan(2);
  });
  it('a comfortable exam keeps the normal pace and reads ok', () => {
    const { pace, exams } = paceFor(plan, lessons, { 1: '2027-06-01' }, plan.startDay, 0);
    expect(pace(20)).toBe(expectedLessonsByDay(20, plan.totalLessons));
    expect(exams[0].status).toBe('ok');
  });
  it('an exam too close to finish is late; a finished level is done', () => {
    const today = parseDay('2027-03-01');
    expect(paceFor(plan, lessons, { 3: '2027-03-10' }, today, 10).exams[0].status).toBe('late');
    expect(paceFor(plan, lessons, { 1: '2027-03-10' }, today, ends.get(1)!).exams[0].status).toBe('done');
  });
  it('behind-plan counts use the exam pace', () => {
    const { pace } = paceFor(plan, lessons, { 2: '2027-02-15' }, plan.startDay, 0);
    const s = dayStatus(plan, plan.startDay + 14, 12, new Set(), lessons, pace);
    expect(s.expectedLessons).toBe(pace(14));
    expect(s.behind).toBeGreaterThan(dayStatus(plan, plan.startDay + 14, 12, new Set(), lessons).behind);
  });
  it('exam dates sync between devices', () => {
    const a = defaultState(), b = defaultState();
    a.settings.exams = { 3: '2027-06-01' };
    b.settings.exams = { 4: '2027-11-01', 3: '2027-07-01' };
    expect(mergeStates(a, b).settings.exams).toEqual({ 3: '2027-06-01', 4: '2027-11-01' });
  });
});

describe('exam pace starts when the date is set', () => {
  it('setting a date mid-course does not put you behind at once', () => {
    const today = plan.startDay + 20;
    const done = expectedLessonsByDay(19, plan.totalLessons);
    const { pace } = paceFor(plan, lessons, { 3: '2027-04-01' }, today, done, { 3: [today, done] });
    expect(dayStatus(plan, today, done, new Set(), lessons, pace).behind).toBeLessThanOrEqual(dayStatus(plan, today, done, new Set(), lessons).behind + 1);
    // ...but it does a week later if nothing was done
    expect(dayStatus(plan, today + 7, done, new Set(), lessons, pace).behind).toBeGreaterThan(dayStatus(plan, today + 7, done, new Set(), lessons).behind);
    expect(pace(parseDay('2027-04-01') - EXAM_BUFFER_DAYS - plan.startDay)).toBe(ends.get(3));
  });
});
