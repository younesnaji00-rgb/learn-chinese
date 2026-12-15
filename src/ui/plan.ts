// Derived "where am I" values used by several screens.
import { dayNumber, dayStatus, paceFor, parseDay, projectedFinish, TARGET_END, weekOfLesson, type DayStatus, type ExamPlan } from '../core/schedule';
import type { Ctx } from './store';

export interface PlanInfo {
  status: DayStatus; plan: { startDay: number; totalLessons: number }; nextLesson: number | null;
  finishDay: number; targetDay: number; currentLevel: number;
  /** exams with a date, soonest first */
  exams: ExamPlan[]; today: number;
}

export function planInfo(ctx: Ctx): PlanInfo {
  const { course, state } = ctx;
  const plan = { startDay: parseDay(state.settings.startDate), totalLessons: course.lessons.length };
  const today = dayNumber(new Date());
  const taken = new Set(state.tests.filter((t) => t.kind === 'weekly').map((t) => t.week));
  const { pace, exams } = paceFor(plan, course.lessons, state.settings.exams, today, state.lessonsDone, state.settings.examFrom);
  const status = dayStatus(plan, today, state.lessonsDone, taken, course.lessons, pace);
  const nextLesson = state.lessonsDone < course.lessons.length ? state.lessonsDone + 1 : null;
  return {
    status, plan, nextLesson, exams, today,
    finishDay: projectedFinish(plan, today, state.lessonsDone), targetDay: parseDay(TARGET_END),
    currentLevel: nextLesson ? course.lessons[nextLesson - 1].l : 5,
  };
}

export const prefsOf = (ctx: Ctx) => ({ speaking: ctx.state.settings.speaking, listening: ctx.state.settings.listening, typing: ctx.state.settings.typing ?? true });

/** Weeks of the plan that each level occupies. */
export function levelWeeks(ctx: Ctx, level: number) {
  const ls = ctx.course.lessons.filter((l) => l.l === level);
  return { from: weekOfLesson(ls[0].n), to: weekOfLesson(ls[ls.length - 1].n) };
}

export function dateLabel(day: number) {
  return new Date(day * 86_400_000).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
