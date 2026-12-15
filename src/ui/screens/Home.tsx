import { mistakes } from '../../core/mistakes';
import { initial } from './ProfilePicker';
import { ArrowRight, Check, ClipboardCheck, ClipboardList, Flame, Layers, NotebookPen, CalendarDays } from 'lucide-preact';
import { useApp, navigate } from '../store';
import { Bar, fmt, pct } from '../parts/bits';
import { planInfo, prefsOf, levelWeeks, dateLabel } from '../plan';
import { levelProgress } from '../../core/progress';
import { lessonSession, practiceTest, reviewSession, weeklyTest, dueCount, mockExam } from '../../core/session';

export function Home() {
  const ctx = useApp();
  const { course, state } = ctx;
  const info = planInfo(ctx);
  const prefs = prefsOf(ctx);
  const now = ctx.now();
  const mist = mistakes(state.deck, now).length;
  const due = dueCount(state.deck, now);
  const s = info.status;
  const next = info.nextLesson ? course.lessons[info.nextLesson - 1] : null;
  const pendingTest = s.pendingTests[0];
  const hasLearned = state.lessonsDone > 0;
  const firstRun = !hasLearned && !Object.keys(state.deck).length;

  const pace = s.phase === 'not-started' ? `Starts ${dateLabel(info.plan.startDay)}`
    : s.behind > 0 ? `${s.behind} lesson${s.behind > 1 ? 's' : ''} behind plan`
    : s.behind < 0 ? `${-s.behind} lesson${s.behind < -1 ? 's' : ''} ahead of plan` : 'On plan';
  const paceClass = s.behind > 2 ? 'warn' : s.behind < 0 ? 'ok' : '';

  // the next exam with a date, and whether it's time for a level test before it
  const exam = info.exams.find((e) => e.examDay >= info.today);
  const examIn = exam ? exam.examDay - info.today : 0;
  const mockDue = exam && examIn <= 21 && !state.tests.some((t) => t.kind === 'mock' && t.level === exam.level && t.date >= (exam.examDay - 21) * 86_400_000);

  const startLesson = () => next && ctx.run(lessonSession(course, state.deck, next.n, prefs));

  return (
    <div class="page">
      <header class="page-head">
        <div class="stack gap-1">
          <span class="eyebrow">{s.phase === 'not-started' ? 'Your plan' : `Week ${Math.max(1, s.week)} · ${s.isTestDay ? 'Test day' : `Day ${s.dayOfWeek + 1}`}`}</span>
          <h1>{firstRun ? 'HSK 1 to 5 by 31 Dec 2027' : next ? `Lesson ${next.n} is next` : 'All 288 lessons done'}</h1>
        </div>
        <div class="row gap-2 wrap">
          {ctx.profiles.length > 1 && (
            <button class="btn btn-ghost btn-sm profile-chip" onClick={ctx.pickLearner} title="Switch learner">
              <span class="avatar sm" aria-hidden="true">{initial(ctx.profile.name)}</span>{ctx.profile.name}
            </button>
          )}
          <span class={`chip ${paceClass}`}>{pace}</span>
          {exam && <a class={`chip ${exam.status === 'tight' || exam.status === 'late' ? 'warn' : 'accent'}`} href="#/settings" title={`HSK ${exam.level} exam on ${dateLabel(exam.examDay)}`}>
            <CalendarDays size={14} aria-hidden="true" /> HSK {exam.level} exam {examIn === 0 ? 'today' : examIn === 1 ? 'tomorrow' : `in ${examIn} days`}</a>}
          {info.exams.filter((e) => e !== exam && e.examDay >= info.today && (e.status === 'tight' || e.status === 'late')).map((e) => (
            <a class="chip warn" href="#/settings">HSK {e.level} exam: {e.status === 'late' ? 'too close' : `${Math.round(e.perDay * 10) / 10} lessons a day`}</a>
          ))}
          {state.streak.count > 1 && <span class="chip"><Flame size={14} aria-hidden="true" /> {state.streak.count}-day streak</span>}
        </div>
      </header>

      {firstRun && (
        <p class="muted prose small home-intro">6 short lessons a week, a test on the 7th day. Each lesson teaches about 12 words, their characters and some grammar, then turns them into flashcards you review daily.</p>
      )}

      <nav class="today-bar" aria-label="Today">
        {next && <button class="btn btn-primary btn-lg today-start" onClick={startLesson}>Start lesson {next.n} <ArrowRight size={20} aria-hidden="true" /></button>}
        <button class="btn btn-secondary today-btn" aria-disabled={!due} onClick={() => due ? ctx.run(reviewSession(course, state.deck, now, prefs, state.settings.maxReviews)) : ctx.toast(hasLearned ? 'Nothing due. New cards appear here when they are due.' : 'Finish lesson 1 first: it turns its words into flashcards.')}>
          <Layers size={20} aria-hidden="true" /><span>Flashcards</span>{due > 0 && <span class="count num">{fmt(due)}</span>}
        </button>
        <button class="btn btn-secondary today-btn" aria-disabled={!hasLearned} onClick={() => hasLearned ? ctx.run(practiceTest(course, state.deck, state.lessonsDone, Math.max(1, s.week), now, prefs)) : ctx.toast('Finish lesson 1 first: the practice test only asks about what you have learned.')}>
          <ClipboardList size={20} aria-hidden="true" /><span>Practice test</span>
        </button>
      </nav>

      <div class="cards-2 today-cards">
        <section class="panel card-c">
          <span class="eyebrow">New lesson</span>
          {next ? (
            <>
              <h3>Lesson {next.n} · HSK {next.l}</h3>
              <p class="han lesson-preview" lang="zh-CN">{next.w.slice(0, 4).map((id) => <span>{course.byId.get(id)!.h}</span>)}{next.w.length > 4 && <span class="faint">…</span>}</p>
              <p class="tiny muted num">{next.w.length} words · {next.c.length} chars{next.g?.length ? ` · ${next.g.length} grammar` : ''}</p>
            </>
          ) : <p class="small muted">Every lesson is done. Keep reviewing until exam day.</p>}
        </section>
        <section class="panel card-c">
          <span class="eyebrow">Flashcards</span>
          <h3 class="num">{due ? `${fmt(due)} due now` : 'Nothing due'}</h3>
          <p class="tiny muted num">{next ? `${next.n - 1}/${course.lessons.length} lessons done` : 'Course done'}</p>
        </section>
        {exam && mockDue && (
          <section class="panel card-c">
            <span class="eyebrow">HSK {exam.level} exam · {dateLabel(exam.examDay)}</span>
            <h3>Take a level test</h3>
            <button class="btn btn-secondary btn-sm" onClick={() => ctx.run(mockExam(course, state.deck, exam.level, Math.max(1, s.week), now, prefs))}>
              <ClipboardCheck size={16} aria-hidden="true" /> Mock exam <ArrowRight size={16} aria-hidden="true" />
            </button>
          </section>
        )}
        {mist >= 5 && (
          <section class="panel card-c">
            <span class="eyebrow">Mistakes</span>
            <h3 class="num">{fmt(mist)} to fix</h3>
            <a class="btn btn-secondary btn-sm" href="#/mistakes"><NotebookPen size={16} aria-hidden="true" /> Open notebook</a>
          </section>
        )}
        {pendingTest && (
          <section class="panel card-c">
            <span class="eyebrow">Weekly test</span>
            <h3>Week {pendingTest} test</h3>
            <button class="btn btn-secondary btn-sm" onClick={() => ctx.run(weeklyTest(course, state.deck, state.lessonsDone, pendingTest, now, prefs))}>
              <ClipboardCheck size={16} aria-hidden="true" /> Take test
            </button>
          </section>
        )}
      </div>

      <section class="stack gap-3" aria-labelledby="levels-h">
        <div class="row between gap-2 wrap">
          <h2 id="levels-h">Levels</h2>
          <span class="tiny muted">Finish on plan: {dateLabel(info.finishDay)}</span>
        </div>
        <ol class="levels cards-2">
          {[1, 2, 3, 4, 5].map((l) => {
            const p = levelProgress(course, state.deck, l, state.lessonsDone, prefs);
            const w = levelWeeks(ctx, l);
            const current = l === info.currentLevel && !!info.nextLesson;
            const done = p.lessons.done === p.lessons.total;
            return (
              <li>
                <a class={`level-card${current ? ' current' : ''}`} href={`#/level/${l}`} aria-label={`HSK ${l}, ${pct(p.pct)} complete`}>
                  <div class="row gap-2">
                    <div class="level-id han" aria-hidden="true">{['一', '二', '三', '四', '五'][l - 1]}</div>
                    <h3 class="level-title grow">HSK {l}</h3>
                    {done ? <Check size={16} aria-hidden="true" class="good-text" /> : <span class="num small">{pct(p.pct)}</span>}
                  </div>
                  <Bar value={p.pct} label={`HSK ${l} completion`} ok={p.pct >= 0.999} />
                  <span class="tiny muted num">{fmt(p.newWords)} words · {p.lessons.done}/{p.lessons.total}</span>
                  <span class={`tiny num ${current ? 'level-now' : 'faint'}`}>{current ? 'In progress' : `Weeks ${w.from}–${w.to}`}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
