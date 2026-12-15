// Plays a session: lesson cards, flashcards, or a test. Saves after every answer.
import { useMemo, useRef, useState } from 'preact/hooks';
import { X, Check, ArrowRight } from 'lucide-preact';
import type { SessionSpec, Step } from '../../core/session';
import { learningLeft } from '../../core/session';
import { introduce, review, creditSkill, markFailed, Rating } from '../../core/srs';
import { cardId, cardLabel } from '../../core/types';
import { exerciseFor, rng } from '../../core/exercises';
import { scoreTest, type TestResult } from '../../core/testBuilder';
import { logDay } from '../../core/store';
import { useApp } from '../store';
import { Bar } from '../parts/bits';
import { prefsOf } from '../plan';
import { LearnWord, LearnChar, LearnGrammar } from '../ex/learn';
import { ReadCard, ChoiceCard, ToneCard } from '../ex/cards';
import { SpeakCard } from '../ex/speak';
import { WriteCard } from '../ex/write';
import { GrammarCard } from '../ex/grammar';
import { PassageCard } from '../ex/passage';
import { TypeCard } from '../ex/type';
import type { ExResult } from '../ex/common';

export function Session({ spec, onExit }: { spec: SessionSpec; onExit: (r?: TestResult) => void }) {
  const ctx = useApp();
  const { course } = ctx;
  const [queue, setQueue] = useState<Step[]>(spec.steps);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<{ step: Step; r: ExResult }[]>([]);
  const [leaving, setLeaving] = useState(false);
  const [finished, setFinished] = useState(false);
  const drained = useRef(new Map<string, number>());
  const t0 = useRef(Date.now());
  const seen = useRef(new Set<string>());
  const prefs = prefsOf(ctx);
  const total = queue.length;
  const step = queue[i];

  const learnTotal = useMemo(() => spec.steps.filter((s) => s.t === 'learn-word').length, [spec]);
  const learnIndex = queue.slice(0, i + 1).filter((s) => s.t === 'learn-word').length;

  function advance(extra: Step[] = []) {
    const nextQueue = extra.length ? [...queue, ...extra] : queue;
    if (extra.length) setQueue(nextQueue);
    if (i + 1 < nextQueue.length) { setI(i + 1); return; }
    // end of queue: re-show cards still in short learning steps (once each)
    if (spec.mode === 'study' && spec.drainLearning) {
      const deck = ctx.state.deck;
      const again = learningLeft(deck, [...seen.current], Date.now()).filter((id) => (drained.current.get(id) ?? 0) < 1);
      if (again.length) {
        const rand = rng(Date.now() % 1000);
        const known = new Set(Object.keys(deck).filter((k) => k[0] === 'w').map((k) => +k.slice(2)));
        again.forEach((id) => drained.current.set(id, (drained.current.get(id) ?? 0) + 1));
        setQueue([...nextQueue, ...again.map((id) => ({ t: 'ex' as const, ex: exerciseFor(course, id, deck[id], known, prefs, rand) }))]);
        setI(i + 1);
        return;
      }
    }
    finish();
  }

  function finish() {
    const minutes = Math.round((Date.now() - t0.current) / 60000);
    if (spec.mode === 'test' && spec.test) {
      const graded = answers.filter((a) => !a.r.skipped && a.step.t === 'ex');
      const items = graded.map((a) => ({ ex: (a.step as Extract<Step, { t: 'ex' }>).ex }));
      const result = scoreTest({ kind: spec.test.kind, week: spec.test.week, level: spec.test.level, skill: spec.test.skill }, items, graded.map((a) => a.r.correct), Date.now(), graded.map((a) => a.r.parts));
      ctx.update((s) => {
        let deck = s.deck;
        const now = Date.now();
        for (const a of graded) {
          const ex = (a.step as Extract<Step, { t: 'ex' }>).ex;
          if (a.r.correct) {
            // a right answer counts for that skill; in a skill test it also "tests you out" of a word you hadn't met
            if (!deck[ex.cardId] && (spec.test!.kind === 'skill' || ex.type === 'passage')) deck = review(introduce(deck, [ex.cardId], now), ex.cardId, Rating.Good, now, ex.skill);
            else deck = creditSkill(deck, ex.cardId, ex.skill);
          } else if (deck[ex.cardId]) deck = markFailed(deck, ex.cardId, now, ex.skill);
        }
        return logDay({ ...s, deck, tests: [...s.tests, result] }, { minutes, reviews: graded.length, correct: graded.filter((a) => a.r.correct).length });
      });
      onExit(result);
      return;
    }
    if (spec.lesson) ctx.update((s) => ({ ...s, lessonsDone: Math.max(s.lessonsDone, spec.lesson!) }));
    ctx.update((s) => logDay(s, { minutes }));
    setFinished(true);
  }

  function onLearn(id: string) {
    seen.current.add(id);
    ctx.update((s) => logDay({ ...s, deck: introduce(s.deck, [id], Date.now()) }, { learned: s.deck[id] ? 0 : 1 }));
    advance();
  }

  function onAnswer(r: ExResult) {
    if (step.t !== 'ex') return;
    const ex = step.ex;
    setAnswers((a) => [...a, { step, r }]);
    if (spec.mode === 'study' && !r.skipped && r.grade) {
      seen.current.add(ex.cardId);
      ctx.update((s) => {
        const deck = s.deck[ex.cardId] ? s.deck : introduce(s.deck, [ex.cardId], Date.now());
        return logDay({ ...s, deck: review(deck, ex.cardId, r.grade!, Date.now(), ex.skill) }, { reviews: 1, correct: r.correct ? 1 : 0 });
      });
    }
    advance();
  }

  if (finished) return <SessionDone spec={spec} answers={answers} onExit={() => onExit()} />;
  if (!step) return <SessionDone spec={spec} answers={answers} onExit={() => onExit()} empty />;

  const exit = () => {
    if (spec.mode === 'test' && answers.length > 0 && !leaving) { setLeaving(true); return; }
    if (spec.mode === 'study' && answers.length + seen.current.size > 0) ctx.toast('Progress saved. Cards you answered are scheduled.');
    onExit();
  };

  return (
    <div class="session">
      <header class="session-top">
        <button class="icon-btn" onClick={exit} aria-label={spec.mode === 'test' ? 'Leave test' : 'Close'}><X size={24} aria-hidden="true" /></button>
        <div class="stack grow gap-1">
          <div class="row between"><span class="small" style={{ fontWeight: 600 }}>{spec.title}</span><span class="small muted num">{Math.min(i + 1, total)} / {total}</span></div>
          <Bar value={i / Math.max(1, total)} label="Session progress" />
        </div>
      </header>
      {leaving && (
        <div class="leave-bar" role="alertdialog" aria-label="Leave test">
          <span class="grow">Leave the test? Answers so far won't count.</span>
          <button class="btn btn-secondary btn-sm" onClick={() => setLeaving(false)} autoFocus>Keep going</button>
          <button class="btn btn-danger btn-sm" onClick={() => onExit()}>Leave test</button>
        </div>
      )}
      <div class="session-body" key={`${i}`}>
        {renderStep(step, spec.mode, onAnswer, onLearn, learnIndex, learnTotal)}
      </div>
    </div>
  );
}

function renderStep(step: Step, mode: 'study' | 'test', onAnswer: (r: ExResult) => void, onLearn: (id: string) => void, li: number, lt: number) {
  switch (step.t) {
    case 'learn-word': return <LearnWord wordId={step.wordId} index={li} total={lt} onDone={() => onLearn(cardId('w', step.wordId))} />;
    case 'learn-char': return <LearnChar char={step.char} onDone={() => onLearn(cardId('c', step.char))} />;
    case 'learn-grammar': return <LearnGrammar grammarId={step.grammarId} onDone={() => onLearn(cardId('g', step.grammarId))} />;
  }
  const ex = step.ex;
  const p = { mode, onDone: onAnswer };
  switch (ex.type) {
    case 'read': return <ReadCard ex={ex} {...p} />;
    case 'meaning': case 'listen': case 'sentence-read': case 'sentence-listen': return <ChoiceCard ex={ex} {...p} />;
    case 'tone': return <ToneCard ex={ex} {...p} />;
    case 'speak': return <SpeakCard ex={ex} {...p} />;
    case 'write': return <WriteCard ex={ex} {...p} />;
    case 'grammar': return <GrammarCard ex={ex} {...p} />;
    case 'passage': return <PassageCard ex={ex} {...p} />;
    case 'type': return <TypeCard ex={ex} {...p} />;
  }
}

function SessionDone({ spec, answers, onExit, empty }: { spec: SessionSpec; answers: { step: Step; r: ExResult }[]; onExit: () => void; empty?: boolean }) {
  const { course } = useApp();
  const graded = answers.filter((a) => !a.r.skipped);
  const right = graded.filter((a) => a.r.correct).length;
  const missed = [...new Set(graded.filter((a) => !a.r.correct).map((a) => (a.step as Extract<Step, { t: 'ex' }>).ex.cardId))];
  const les = spec.lesson ? course.lessons[spec.lesson - 1] : null;
  return (
    <div class="session done-screen">
      <div class="done-card panel stack gap-5">
        {empty ? <h1>Nothing to do here yet</h1> : (
          <>
            <div class="row gap-3"><span class="done-check"><Check size={28} aria-hidden="true" /></span>
              <div class="stack"><span class="eyebrow">{les ? `Lesson ${les.n} complete` : 'Session complete'}</span>
                <h1 class="num">{graded.length ? `${right} of ${graded.length} right` : 'Done'}</h1></div></div>
            {les && <p class="muted">{les.w.length} new words, {les.c.length} characters{les.g?.length ? ` and ${les.g.length} grammar point${les.g.length > 1 ? 's' : ''}` : ''} are now in your flashcards. They'll come back when they're due.</p>}
            {missed.length > 0 && (
              <div class="stack gap-2"><span class="eyebrow">To review again soon</span>
                <p class="han missed-list" lang="zh-CN">{missed.map((id) => cardLabel(course, id)).join('　')}</p></div>
            )}
          </>
        )}
        <div class="row gap-3"><span class="grow" /><button class="btn btn-primary btn-lg" onClick={onExit} autoFocus>Done <ArrowRight size={20} aria-hidden="true" /></button></div>
      </div>
    </div>
  );
}
