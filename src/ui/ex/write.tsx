// Handwriting: write the character from its meaning and sound. Finger or stylus.
import { useEffect, useRef, useState } from 'preact/hooks';
import { ArrowRight, Lightbulb, Eye, RotateCcw, Check } from 'lucide-preact';
import type { Exercise } from '../../core/exercises';
import { Rating } from '../../core/srs';
import { useApp } from '../store';
import { Pinyin } from '../parts/pinyin';
import { Actions, SayButton, type ExProps } from './common';
import { startQuiz, gradeWriting, loadCharData, type QuizOutcome } from '../../writing/strokeQuiz';
import { writerColors } from './learn';

type Of<T extends Exercise['type']> = Extract<Exercise, { type: T }>;

export function WriteCard({ ex, onDone }: ExProps<Of<'write'>>) {
  const { course, state } = useApp();
  const info = course.chars[ex.char];
  const box = useRef<HTMLDivElement>(null);
  const quiz = useRef<ReturnType<typeof startQuiz> | null>(null);
  const [outline, setOutline] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0, mistakes: 0 });
  const [outcome, setOutcome] = useState<QuizOutcome | null>(null);
  const [strokes, setStrokes] = useState(0);
  const [round, setRound] = useState(0);
  const size = Math.max(260, Math.min(400, Math.round(Math.min(innerHeight * 0.5, innerWidth * 0.45))));
  const word = course.words.find((w) => w.h.includes(ex.char) && w.h.length > 1 && w.l <= (info?.l ?? 5));

  useEffect(() => {
    if (!box.current) return;
    box.current.innerHTML = '';
    setOutcome(null);
    setProgress({ done: 0, total: 0, mistakes: 0 });
    loadCharData(ex.char).then((d) => setStrokes((d as { strokes: string[] }).strokes.length)).catch(() => {});
    const q = startQuiz(box.current, ex.char, {
      size, showOutline: outline, ...writerColors(),
      onStroke: (done, total) => setProgress((p) => ({ ...p, done, total })),
      onMistake: (m) => setProgress((p) => ({ ...p, mistakes: m })),
    });
    quiz.current = q;
    q.result.then(setOutcome);
    return () => { box.current && (box.current.innerHTML = ''); };
  }, [ex.cardId, round]);

  const grade = outcome ? gradeWriting(outcome, strokes || progress.total || 1, outline) : null;
  const ok = grade !== null && grade >= Rating.Hard;

  return (
    <div class="ex write">
      <div class="write-prompt stack gap-4">
        <span class="eyebrow">Write the character</span>
        <div class="row gap-3 wrap">{info?.p && <Pinyin pn={info.p} class="pinyin-l" colored={state.settings.toneColors} />}<SayButton text={word?.h ?? ex.char} /></div>
        <p class="prompt-en">{info?.m || word?.m[0]}</p>
        {word && <p class="small muted">as in <span class="han">{word.h.replace(ex.char, '＿')}</span> {word.p} · {word.m[0].split(';')[0]}</p>}
        <p class="small faint num">{progress.total ? `Stroke ${progress.done} of ${progress.total}` : strokes ? `${strokes} strokes` : ''}{progress.mistakes ? ` · ${progress.mistakes} slip${progress.mistakes > 1 ? 's' : ''}` : ''}</p>
        {!outcome && (
          <div class="row gap-2 wrap">
            <button class="btn btn-secondary btn-sm" onClick={() => quiz.current?.hint()}><Lightbulb size={16} aria-hidden="true" /> Hint</button>
            <button class="btn btn-secondary btn-sm" onClick={() => { setOutline(true); quiz.current?.showOutline(); }} aria-pressed={outline}><Eye size={16} aria-hidden="true" /> Show outline</button>
          </div>
        )}
        {outcome && <p class="small muted">After 3 slips on a stroke the app shows it for you. Hints and the outline lower the grade.</p>}
      </div>
      <div class="write-pad">
        <div ref={box} class="grid-bg writer" data-char={ex.char} style={{ width: `${size}px`, height: `${size}px` }} aria-label={`Writing area for ${info?.m ?? 'the character'}`} />
      </div>
      <Actions>
        {outcome && (
          <div class={`verdict ${ok ? 'good' : 'bad'}`} role="status">
            {ok && <Check size={20} aria-hidden="true" />}
            <span><span class="han">{ex.char}</span> · {outcome.mistakes === 0 && outcome.hints === 0 ? 'Perfect strokes' : `${outcome.mistakes} slip${outcome.mistakes === 1 ? '' : 's'}${outcome.hints ? `, ${outcome.hints} hint${outcome.hints > 1 ? 's' : ''}` : ''}`}</span>
          </div>
        )}
        <span class="grow" />
        {outcome && !ok && <button class="btn btn-secondary btn-lg" onClick={() => setRound((r) => r + 1)}><RotateCcw size={18} aria-hidden="true" /> Write again</button>}
        {outcome && <button class="btn btn-primary btn-lg" onClick={() => onDone({ correct: ok, grade: grade! })}>Continue <ArrowRight size={20} aria-hidden="true" /></button>}
        {!outcome && <button class="btn btn-ghost" onClick={() => onDone({ correct: false, grade: Rating.Again })}>I don't know it</button>}
      </Actions>
    </div>
  );
}
