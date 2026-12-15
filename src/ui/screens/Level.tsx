import { ArrowLeft, BookOpenText, Ear, Mic, PenLine, Puzzle, Check, ArrowRight, ScrollText, Keyboard } from 'lucide-preact';
import type { Skill } from '../../core/types';
import { navigate, useApp } from '../store';
import { Bar, fmt, pct } from '../parts/bits';
import { planInfo, prefsOf, levelWeeks, dateLabel } from '../plan';
import { levelProgress } from '../../core/progress';
import { lessonSession, mockExam, skillLearn, skillTest, passagePractice, passageProgress, typingPractice } from '../../core/session';

const SKILL_META: Record<Skill, { name: string; icon: typeof Ear; unit: string; learn: string; about: string }> = {
  reading: { name: 'Reading', icon: BookOpenText, unit: 'words', learn: 'Learn words', about: 'Recognise each word and its meaning.' },
  listening: { name: 'Listening', icon: Ear, unit: 'words', learn: 'Practise listening', about: 'Pick the word you hear and its tones.' },
  speaking: { name: 'Speaking', icon: Mic, unit: 'words', learn: 'Practise speaking', about: 'Say each word; pronunciation and tones are checked.' },
  writing: { name: 'Writing', icon: PenLine, unit: 'characters', learn: 'Practise writing', about: 'Write each character stroke by stroke.' },
  grammar: { name: 'Grammar', icon: Puzzle, unit: 'points', learn: 'Learn grammar', about: 'Patterns with fill-in and word-order drills.' },
};

export function Level({ level }: { level: number }) {
  const ctx = useApp();
  const { course, state } = ctx;
  if (!(level >= 1 && level <= 5)) return <div class="page"><h1>Level not found</h1><a class="btn btn-secondary" href="#/">Back to home</a></div>;
  const prefs = prefsOf(ctx);
  const info = planInfo(ctx);
  const p = levelProgress(course, state.deck, level, state.lessonsDone, prefs);
  const w = levelWeeks(ctx, level);
  const lessons = course.lessons.filter((l) => l.l === level);
  const nextHere = lessons.find((l) => l.n > state.lessonsDone);
  const now = ctx.now();
  const week = Math.max(1, info.status.week);
  const exam = info.exams.find((e) => e.level === level);
  const levelTests = state.tests.filter((t) => t.kind === 'mock' && t.level === level);
  const bestMock = levelTests.reduce((b, t) => Math.max(b, t.score), -1);

  const pp = passageProgress(course, state.deck, level, state.lessonsDone);
  const passages = () => {
    const r = passagePractice(course, state.deck, level, state.lessonsDone, prefs);
    if ('blocked' in r) ctx.toast(r.blocked, r.lesson ? { label: `Start lesson ${r.lesson}`, run: () => ctx.run(lessonSession(course, state.deck, r.lesson!, prefs)) } : undefined);
    else ctx.run(r);
  };
  const typingOn = state.settings.typing ?? true;
  const typedWords = course.words.filter((x) => x.l === level && (state.deck[`w:${x.id}`]?.skills?.writing ?? 0) > 0).length;
  const typing = () => {
    if (!typingOn) return ctx.toast('Typing practice is turned off in Settings.');
    const r = typingPractice(course, state.deck, level, now);
    if ('blocked' in r) ctx.toast(r.blocked, nextHere ? { label: `Start lesson ${nextHere.n}`, run: () => ctx.run(lessonSession(course, state.deck, nextHere.n, prefs)) } : undefined);
    else ctx.run(r);
  };
  const learn = (skill: Skill) => {
    if (skill === 'writing') return navigate(`/copybook/${level}`);
    const plan = skillLearn(course, state.deck, level, skill, state.lessonsDone, now, prefs);
    if (plan.kind === 'lesson') ctx.run(lessonSession(course, state.deck, plan.lesson, prefs));
    else if (plan.kind === 'session') ctx.run(plan.spec);
    else ctx.toast(plan.reason, plan.lesson ? { label: `Start lesson ${plan.lesson}`, run: () => ctx.run(lessonSession(course, state.deck, plan.lesson!, prefs)) } : undefined);
  };
  const test = (skill: Skill) => {
    if ((skill === 'speaking' && !prefs.speaking) || (skill === 'listening' && !prefs.listening)) return ctx.toast(`${SKILL_META[skill].name} is turned off in Settings.`);
    ctx.run(skillTest(course, state.deck, level, skill, week, now, prefs));
  };

  return (
    <div class="page">
      <a class="btn btn-ghost back" href="#/"><ArrowLeft size={18} aria-hidden="true" /> Home</a>
      <header class="level-head panel">
        <div class="row gap-3" style={{ alignItems: 'baseline' }}>
          <h1>HSK {level}</h1>
          <span class="small muted num grow">{fmt(p.newWords)} new · {fmt(p.totalWords)} total · weeks {w.from}–{w.to}</span>
          <span class="num small">{pct(p.pct)}</span>
        </div>
        <Bar value={p.pct} label={`HSK ${level} completion`} ok={p.pct >= 0.999} />
        <span class="tiny muted num">Lessons {p.lessons.done}/{p.lessons.total}{bestMock >= 0 ? ` · Best level test ${bestMock}%` : ''}{exam ? ` · Exam ${dateLabel(exam.examDay)}, lessons done by ${dateLabel(exam.finishBy)}` : ''}</span>
        <div class="level-actions">
          {nextHere
            ? <button class="btn btn-primary" onClick={() => ctx.run(lessonSession(course, state.deck, nextHere.n, prefs))}>Learn lesson {nextHere.n} <ArrowRight size={18} aria-hidden="true" /></button>
            : <span class="chip ok"><Check size={14} aria-hidden="true" /> All lessons done</span>}
          <button class="btn btn-secondary" onClick={() => ctx.run(mockExam(course, state.deck, level, week, now, prefs))}>Level test</button>
        </div>
      </header>

      <h2 class="section-h">Skills</h2>
      <div class="skills">
        {(['reading', 'listening', 'speaking', 'writing', 'grammar'] as Skill[]).map((s) => {
          const m = SKILL_META[s];
          const sp = p.skills[s];
          const off = (s === 'speaking' && !prefs.speaking) || (s === 'listening' && !prefs.listening);
          return (
            <section class={`panel skill${off ? ' off' : ''}`} aria-labelledby={`sk-${s}`}>
              <div class="row gap-2">
                <m.icon size={20} strokeWidth={1.75} aria-hidden="true" class="skill-icon" />
                <h3 id={`sk-${s}`}>{m.name}</h3>
                <span class="grow" />
                <span class="num small">{pct(sp.pct)}</span>
              </div>
              <Bar value={sp.pct} label={`${m.name} completion`} ok={sp.pct >= 0.999} />
              <p class="tiny muted num">{off ? 'Turned off in Settings' : `${fmt(sp.done)} of ${fmt(sp.total)} ${m.unit} done${sp.started > sp.done ? ` · ${fmt(sp.started - sp.done)} started` : ''}`}</p>
              <p class="tiny faint skill-about">{m.about}</p>
              <div class="row gap-2 skill-actions">
                <button class="btn btn-secondary btn-sm grow" onClick={() => learn(s)}>{s === 'reading' && nextHere ? `Lesson ${nextHere.n}` : 'Learn'}</button>
                <button class="btn btn-ghost btn-sm" onClick={() => test(s)}>Test</button>
              </div>
            </section>
          );
        })}
        <section class="panel skill" aria-labelledby="sk-passages">
          <div class="row gap-2">
            <ScrollText size={20} strokeWidth={1.75} aria-hidden="true" class="skill-icon" />
            <h3 id="sk-passages">Passages</h3>
            <span class="grow" />
            <span class="num small">{pct(pp.pct)}</span>
          </div>
          <Bar value={pp.pct} label="Passages completion" ok={pp.pct >= 0.999} />
          <p class="tiny muted num">{pp.done} of {pp.total} passed · {pp.open} open to you</p>
          <p class="tiny faint skill-about">Exam-style conversations and texts with questions.</p>
          <div class="row gap-2 skill-actions">
            <button class="btn btn-secondary btn-sm grow" onClick={passages}>Practise</button>
          </div>
        </section>
        <section class={`panel skill${typingOn ? '' : ' off'}`} aria-labelledby="sk-typing">
          <div class="row gap-2">
            <Keyboard size={20} strokeWidth={1.75} aria-hidden="true" class="skill-icon" />
            <h3 id="sk-typing">Typing</h3>
            <span class="grow" />
            <span class="num small">{pct(typedWords / Math.max(1, p.newWords))}</span>
          </div>
          <Bar value={typedWords / Math.max(1, p.newWords)} label="Typing completion" ok={typedWords >= p.newWords} />
          <p class="tiny muted num">{typingOn ? `${fmt(typedWords)} of ${fmt(p.newWords)} words typed` : 'Turned off in Settings'}</p>
          <p class="tiny faint skill-about">Type with pinyin, as in the computer-based exam.</p>
          <div class="row gap-2 skill-actions">
            <button class="btn btn-secondary btn-sm grow" onClick={typing}>Practise</button>
          </div>
        </section>
      </div>

      <h2 class="section-h">Lessons</h2>
      <ol class="lesson-list panel flush">
        {lessons.map((l) => {
          const done = l.n <= state.lessonsDone;
          const isNext = l.n === state.lessonsDone + 1;
          return (
            <li>
              <button class={`lesson-row${isNext ? ' next' : ''}`} onClick={() => ctx.run(lessonSession(course, state.deck, l.n, prefs))}>
                <span class="num lesson-n">{l.n}</span>
                <span class="han grow lesson-words" lang="zh-CN">{l.w.map((id) => course.byId.get(id)!.h).join('　')}</span>
                <span class="tiny faint num lesson-meta">{l.w.length} words{l.g?.length ? ` · ${l.g.length} grammar` : ''}</span>
                {done ? <span class="chip ok"><Check size={14} aria-hidden="true" /> Done</span> : isNext ? <span class="chip accent">Next</span> : <span class="chip">Week {Math.ceil(l.n / 6)}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
