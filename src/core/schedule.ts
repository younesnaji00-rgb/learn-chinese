// The course calendar: 6 lesson days + 1 test day per week.
// 288 lessons over 48 weeks, then review/mock-exam weeks up to the target date.
import type { Lesson } from './types';

export const DAY_MS = 86_400_000;
export const LESSONS_PER_WEEK = 6;
export const TARGET_END = '2027-12-31';

/** Local-midnight day number for a date (so "today" follows the tablet's clock, not UTC). */
export function dayNumber(d: Date): number {
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60_000) / DAY_MS);
}
export function parseDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return dayNumber(new Date(y, m - 1, d));
}
export function dayToISO(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

export interface Plan {
  startDay: number;
  totalLessons: number;
}

export interface DayStatus {
  dayIndex: number; // days since course start (0-based)
  week: number; // 1-based course week
  dayOfWeek: number; // 0..6 within the course week; 6 = test day
  isTestDay: boolean;
  /** Lessons that should be finished by the end of today to stay on plan. */
  expectedLessons: number;
  /** Positive = lessons behind plan. Negative = ahead. */
  behind: number;
  phase: 'not-started' | 'learning' | 'review' | 'finished';
  /** Course weeks whose test is due (week fully elapsed or today is its test day) but not taken. */
  pendingTests: number[];
  levelOfWeek: number; // HSK level being learned in this week (6 = review phase)
}

/** Week (1-based) in which lesson n is scheduled. */
export const weekOfLesson = (n: number) => Math.ceil(n / LESSONS_PER_WEEK);

export function expectedLessonsByDay(dayIndex: number, totalLessons: number): number {
  if (dayIndex < 0) return 0;
  const week = Math.floor(dayIndex / 7);
  const dow = dayIndex % 7;
  return Math.min(totalLessons, week * LESSONS_PER_WEEK + Math.min(dow + 1, LESSONS_PER_WEEK));
}

export function dayStatus(plan: Plan, today: number, lessonsDone: number, testsTaken: Set<number>, lessons: Lesson[]): DayStatus {
  const dayIndex = today - plan.startDay;
  const week = Math.floor(dayIndex / 7) + 1;
  const dayOfWeek = ((dayIndex % 7) + 7) % 7;
  const expected = expectedLessonsByDay(dayIndex, plan.totalLessons);
  const contentWeeks = Math.ceil(plan.totalLessons / LESSONS_PER_WEEK);
  const pendingTests: number[] = [];
  // a week's test unlocks on its test day (day 7) or as soon as you've finished that week's lessons
  const lastTestable = Math.max(dayOfWeek === 6 ? week : week - 1, Math.floor(lessonsDone / LESSONS_PER_WEEK));
  for (let w = 1; w <= lastTestable; w++) {
    if (testsTaken.has(w)) continue;
    // you can only be tested on a week once you've studied something in it
    if (w <= contentWeeks && lessonsDone < (w - 1) * LESSONS_PER_WEEK + 1) continue;
    pendingTests.push(w);
  }
  const phase = dayIndex < 0 ? 'not-started' : lessonsDone < plan.totalLessons ? 'learning' : parseDay(TARGET_END) < today ? 'finished' : 'review';
  const cur = lessons[Math.min(lessons.length - 1, Math.max(0, (week - 1) * LESSONS_PER_WEEK))];
  return {
    dayIndex, week, dayOfWeek, isTestDay: dayOfWeek === 6, expectedLessons: expected,
    // behind: lessons due before today (today's isn't late yet); ahead (negative): past today's target
    behind: lessonsDone > expected ? expected - lessonsDone : Math.max(0, (dayIndex <= 0 ? 0 : expectedLessonsByDay(dayIndex - 1, plan.totalLessons)) - lessonsDone),
    phase, pendingTests,
    levelOfWeek: week > contentWeeks ? 6 : cur?.l ?? 1,
  };
}

/** Lessons that close out an HSK level: finishing one unlocks that level's mock exam. */
export function levelEndLessons(lessons: Lesson[]): Map<number, number> {
  const m = new Map<number, number>();
  for (const l of lessons) m.set(l.l, Math.max(m.get(l.l) ?? 0, l.n));
  return m;
}

/** Projected finish date if you keep doing `perDay` lessons on lesson days from now on. */
export function projectedFinish(plan: Plan, today: number, lessonsDone: number): number {
  const remaining = plan.totalLessons - lessonsDone;
  if (remaining <= 0) return today;
  const dayIndex = Math.max(0, today - plan.startDay);
  let d = dayIndex, left = remaining;
  while (left > 0) { if (d % 7 !== 6) left--; if (left > 0) d++; }
  return plan.startDay + d;
}
