import { ArrowRight, Check, ClipboardCheck, Flame } from 'lucide-preact';
import { useApp, navigate } from '../store';
import { Bar, fmt, pct } from '../parts/bits';
import { planInfo, prefsOf, levelWeeks, dateLabel } from '../plan';
import { levelProgress } from '../../core/progress';
import { lessonSession, practiceTest, reviewSession, weeklyTest, dueCount } from '../../core/session';

export function Home() {
  const ctx = useApp();
  const { course, state } = ctx;
  const info = planInfo(ctx);
  const prefs = prefsOf(ctx);
  const now = ctx.now();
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

  const startLesson = () => next && ctx.run(lessonSession(course, state.deck, next.n, prefs));

  return (
    <div class="page">
      <header class="page-head">
        <div class="stack gap-1">
          <span class="eyebrow">{s.phase === 'not-started' ? 'Your plan' : `Week ${Math.max(1, s.week)} · ${s.isTestDay ? 'Test day' : `Day ${s.dayOfWeek + 1}`}`}</span>
          <h1>{firstRun ? 'HSK 1 to 5 by 31 Dec 2027' : next ? `Lesson ${next.n} is next` : 'All 288 lessons done'}</h1>
        </div>
        <div class="row gap-2 wrap">
          <span class={`chip ${paceClass}`}>{pace}</span>
          {state.streak.count > 1 && <span class="chip"><Flame size={14} aria-hidden="true" /> {state.streak.count}-day streak</span>}
        </div>
      </header>

      <div class="home-grid">
        <section class="panel today stack gap-5" aria-labelledby="today-h">
          <h2 id="today-h" class="sr-only">Today</h2>
          {firstRun && (
            <p class="muted prose small">6 short lessons a week, a test on the 7th day. Each lesson teaches about 12 words, their characters and some grammar, then turns them into flashcards you review daily.</p>
          )}
          {next ? (
            <div class="stack gap-3">
              <div class="row between gap-3">
                <div class="stack">
                  <span class="eyebrow">New lesson</span>
                  <h3>Lesson {next.n} · HSK {next.l}</h3>
                </div>
                <span class="tiny faint num">{next.n - 1}/{course.lessons.length}</span>
              </div>
              <p class="han lesson-preview" lang="zh-CN">{next.w.slice(0, 6).map((id) => <span>{course.byId.get(id)!.h}</span>)}{next.w.length > 6 && <span class="faint">…</span>}</p>
              <p class="small muted">{next.w.length} words · {next.c.length} new characters{next.g?.length ? ` · ${next.g.length} grammar point${next.g.length > 1 ? 's' : ''}` : ''}</p>
              <button class="btn btn-primary btn-lg" onClick={startLesson}>Start lesson {next.n} <ArrowRight size={20} aria-hidden="true" /></button>
            </div>
          ) : (
            <p class="muted">Every lesson is done. Keep your reviews going and take the level tests until exam day.</p>
          )}

          <hr class="divider" />

          <div class="stack gap-3">
            <div class="row between gap-3">
              <div class="stack">
                <span class="eyebrow">Flashcards</span>
                <h3 class="num">{due ? `${fmt(due)} due now` : 'Nothing due'}</h3>
              </div>
              {due > 0 && <button class="btn btn-secondary" onClick={() => ctx.run(reviewSession(course, state.deck, now, prefs, state.settings.maxReviews))}>Review</button>}
            </div>
            {!due && hasLearned && <p class="small muted">You're up to date. New cards appear here when they're due.</p>}
          </div>

          {pendingTest && (
            <>
              <hr class="divider" />
              <div class="row between gap-3">
                <div class="stack">
                  <span class="eyebrow">Weekly test</span>
                  <h3>Week {pendingTest} test</h3>
                  <span class="small muted">40 questions on everything so far</span>
                </div>
                <button class="btn btn-secondary" onClick={() => ctx.run(weeklyTest(course, state.deck, state.lessonsDone, pendingTest, now, prefs))}>
                  <ClipboardCheck size={18} aria-hidden="true" /> Take test
                </button>
              </div>
            </>
          )}

          <hr class="divider" />
          <div class="row between gap-3">
            <div class="stack">
              <span class="eyebrow">Practice test</span>
              <span class="small muted">{hasLearned ? '20 mixed questions. Doesn\'t count as your weekly test.' : 'Unlocks after your first lesson.'}</span>
            </div>
            <button class="btn btn-ghost" aria-disabled={!hasLearned} onClick={() => hasLearned ? ctx.run(practiceTest(course, state.deck, state.lessonsDone, Math.max(1, s.week), now, prefs)) : ctx.toast('Finish lesson 1 first: the practice test only asks about what you have learned.')}>
              Practice test
            </button>
          </div>
        </section>

        <section class="stack gap-3" aria-labelledby="levels-h">
          <div class="row between">
            <h2 id="levels-h">Levels</h2>
            <span class="small muted">Finish on plan: {dateLabel(info.finishDay)}</span>
          </div>
          <ol class="levels">
            {[1, 2, 3, 4, 5].map((l) => {
              const p = levelProgress(course, state.deck, l, state.lessonsDone, prefs);
              const w = levelWeeks(ctx, l);
              const current = l === info.currentLevel && !!info.nextLesson;
              const done = p.lessons.done === p.lessons.total;
              return (
                <li>
                  <a class={`level-card${current ? ' current' : ''}`} href={`#/level/${l}`} aria-label={`HSK ${l}, ${pct(p.pct)} complete`}>
                    <div class="level-id han" aria-hidden="true">{['一', '二', '三', '四', '五'][l - 1]}</div>
                    <div class="stack gap-2 grow">
                      <div class="row between gap-3 wrap">
                        <div class="row gap-3" style={{ alignItems: 'baseline' }}>
                          <h3 class="level-title">HSK {l}</h3>
                          <span class="small muted num">{fmt(p.newWords)} new · {fmt(p.totalWords)} total words</span>
                        </div>
                        {current ? <span class="chip accent">In progress</span> : done ? <span class="chip ok"><Check size={14} aria-hidden="true" /> Lessons done</span> : <span class="tiny faint">Weeks {w.from}–{w.to}</span>}
                      </div>
                      <div class="row gap-3">
                        <div class="grow"><Bar value={p.pct} label={`HSK ${l} completion`} ok={p.pct >= 0.999} /></div>
                        <span class="num small level-pct">{pct(p.pct)}</span>
                      </div>
                      <span class="tiny faint num">Lessons {p.lessons.done}/{p.lessons.total} · {p.skills.writing.total} characters · {p.skills.grammar.total} grammar points</span>
                    </div>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
