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

export function dayStatus(plan: Plan, today: number, lessonsDone: number, testsTaken: Set<number>, lessons: Lesson[], pace: (dayIndex: number) => number = (d) => expectedLessonsByDay(d, plan.totalLessons)): DayStatus {
  const dayIndex = today - plan.startDay;
  const week = Math.floor(dayIndex / 7) + 1;
  const dayOfWeek = ((dayIndex % 7) + 7) % 7;
  const expected = pace(dayIndex);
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
    behind: lessonsDone > expected ? expected - lessonsDone : Math.max(0, (dayIndex <= 0 ? 0 : pace(dayIndex - 1)) - lessonsDone),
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

/** Revision time kept before each exam: the level's lessons should be done this many days earlier. */
export const EXAM_BUFFER_DAYS = 21;
export type ExamDates = Partial<Record<number, string>>;
export interface ExamPlan {
  /** pace starts from this day with this many lessons done */
  fromDay: number; fromDone: number;
  level: number; examDay: number; finishBy: number; lastLesson: number;
  /** lessons left for this level and everything before it */
  left: number;
  /** lessons a day needed (on 6 lesson days a week) to be done by finishBy; Infinity if that day has passed */
  perDay: number;
  status: 'done' | 'ok' | 'tight' | 'late';
}

/**
 * Pace with exam dates: each level with a date must be finished `EXAM_BUFFER_DAYS` before it.
 * Its lessons are spread evenly from the course start up to then; levels without a date keep 6 a week.
 * Returns the expected-lessons-by-day function and a summary per exam.
 */
export function paceFor(plan: Plan, lessons: Lesson[], exams: ExamDates | undefined, today: number, lessonsDone: number, from: Partial<Record<number, [number, number]>> = {}) {
  const ends = levelEndLessons(lessons);
  const list: ExamPlan[] = [];
  for (const [lv, iso] of Object.entries(exams ?? {})) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) continue;
    const level = +lv, examDay = parseDay(iso), finishBy = examDay - EXAM_BUFFER_DAYS, lastLesson = ends.get(level) ?? 0;
    const left = Math.max(0, lastLesson - lessonsDone);
    const lessonDays = Math.max(0, Math.floor(((finishBy - today + 1) * 6) / 7));
    const perDay = left === 0 ? 0 : lessonDays > 0 ? left / lessonDays : Infinity;
    const [fromDay, fromDone] = from[level] ?? [plan.startDay, 0];
    list.push({ fromDay, fromDone, level, examDay, finishBy, lastLesson, left, perDay, status: left === 0 ? 'done' : perDay === Infinity ? 'late' : perDay > 2 ? 'tight' : 'ok' });
  }
  list.sort((a, b) => a.examDay - b.examDay);
  const pace = (dayIndex: number) => {
    let e = expectedLessonsByDay(dayIndex, plan.totalLessons);
    // from the day the date was set, the level's remaining lessons are spread evenly up to finishBy
    for (const x of list) {
      const d = plan.startDay + dayIndex;
      if (d < x.fromDay) continue;
      const span = Math.max(1, x.finishBy - x.fromDay + 1);
      e = Math.max(e, Math.min(x.lastLesson, x.fromDone + Math.ceil(((x.lastLesson - x.fromDone) * (d - x.fromDay + 1)) / span)));
    }
    return Math.min(plan.totalLessons, e);
  };
  return { pace, exams: list };
}
