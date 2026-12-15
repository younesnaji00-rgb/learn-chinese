import { mistakes } from '../../core/mistakes';
import { useApp } from '../store';
import { planInfo, dateLabel } from '../plan';
import { dayNumber, dayToISO, LESSONS_PER_WEEK } from '../../core/schedule';
import { fmt } from '../parts/bits';
import { State } from '../../core/srs';

export function Progress() {
  const ctx = useApp();
  const { state, course } = ctx;
  const info = planInfo(ctx);
  const weekly = state.tests.filter((t) => t.kind === 'weekly').sort((a, b) => a.week - b.week);
  const mocks = state.tests.filter((t) => t.kind === 'mock');
  const today = dayNumber(new Date());
  const days = Array.from({ length: 28 }, (_, i) => { const d = today - 27 + i; const iso = dayToISO(d); return { d, iso, log: state.log[iso] }; });
  const maxRev = Math.max(10, ...days.map((d) => d.log?.reviews ?? 0));
  const known = Object.entries(state.deck).filter(([id, c]) => id[0] === 'w' && c.state === State.Review).length;
  const chars = Object.keys(state.deck).filter((id) => id[0] === 'c').length;
  const onTrack = info.finishDay <= info.targetDay;
  const totalMinutes = Object.values(state.log).reduce((a, l) => a + l.minutes, 0);
  return (
    <div class="page">
      <header class="page-head"><div class="stack gap-1"><span class="eyebrow">Progress</span><h1>{state.lessonsDone} of {course.lessons.length} lessons</h1></div></header>
      <div class="progress-grid">
        <section class="panel stack gap-3">
          <span class="eyebrow">Finish date</span>
          <p class="big-num">{dateLabel(info.finishDay)}</p>
          <p class={`small ${onTrack ? 'muted' : 'warn-text'}`}>{onTrack ? `Before your 31 Dec 2027 goal at ${LESSONS_PER_WEEK} lessons a week.` : `After your 31 Dec 2027 goal. Do a 2nd lesson on some days to catch up.`}</p>
        </section>
        <section class="panel stack gap-2">
          <span class="eyebrow">Learned</span>
          <p class="num"><span class="big-num">{fmt(known)}</span> <span class="muted">words known</span></p>
          <a class="small" href="#/mistakes">Mistakes notebook: {fmt(mistakes(state.deck, ctx.now()).length)} to fix →</a>
          <p class="small muted num">{fmt(Object.keys(state.deck).filter((i) => i[0] === 'w').length)} words met · {fmt(chars)} characters · {Math.round(totalMinutes / 60)} h studied</p>
        </section>
      </div>

      <h2 class="section-h">Weekly tests</h2>
      {weekly.length ? (
        <div class="panel">
          <svg class="chart" viewBox={`0 0 ${Math.max(12, weekly.length) * 28} 140`} role="img" aria-label="Weekly test scores">
            {[0, 50, 100].map((v) => <line x1={0} x2={Math.max(12, weekly.length) * 28} y1={120 - v} y2={120 - v} class="grid-line" />)}
            {weekly.map((t, i) => {
              const latest = i === weekly.length - 1;
              return (
                <g>
                  <rect x={i * 28 + 6} y={120 - t.score} width={16} height={Math.max(1, t.score)} rx={3} class={latest ? 'bar-hi' : 'bar-lo'} />
                  <text x={i * 28 + 14} y={136} class="chart-x">{t.week}</text>
                  {latest && <text x={i * 28 + 14} y={114 - t.score} class="chart-v">{t.score}%</text>}
                </g>
              );
            })}
          </svg>
          <p class="tiny faint">Score per course week, 0–100%. Latest highlighted.</p>
        </div>
      ) : <p class="muted panel">Your first weekly test unlocks on day 7, or as soon as you finish the week's 6 lessons.</p>}

      {mocks.length > 0 && (
        <>
          <h2 class="section-h">Level tests</h2>
          <ul class="word-list panel flush">
            {[1, 2, 3, 4, 5].map((l) => {
              const ts = mocks.filter((m) => m.level === l);
              if (!ts.length) return null;
              return <li class="word-row" style={{ cursor: 'default' }}><span class="grow">HSK {l}</span><span class="small muted num">{ts.length} attempt{ts.length > 1 ? 's' : ''} · last {ts[ts.length - 1].score}% · best {Math.max(...ts.map((t) => t.score))}%</span></li>;
            })}
          </ul>
        </>
      )}

      <h2 class="section-h">Last 4 weeks</h2>
      <div class="panel">
        <div class="heat" role="img" aria-label="Reviews per day, last 28 days">
          {days.map((d) => {
            const r = d.log?.reviews ?? 0;
            return <div class="heat-cell" title={`${d.iso}: ${r} reviews`} style={{ '--h': `${Math.round((r / maxRev) * 100)}%` } as never}><i /></div>;
          })}
        </div>
        <p class="tiny faint num" style={{ marginTop: 'var(--s-2)' }}>Reviews per day · most {maxRev} · today on the right</p>
      </div>
    </div>
  );
}
