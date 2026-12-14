// Grammar drills as puzzles: build the whole sentence tile by tile from the English.
// The grammar point's title stays hidden until you check, so it can't give the answer away.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { ArrowRight, Check, X, Undo2, ThumbsUp } from 'lucide-preact';
import { pinyin } from 'pinyin-pro';
import type { Exercise } from '../../core/exercises';
import { buildPuzzle, bankOf, isCorrect } from '../../core/grammarPuzzle';
import { Rating } from '../../core/srs';
import { useApp } from '../store';
import { Actions, SentenceAudio, useKey, type ExProps } from './common';

type Of<T extends Exercise['type']> = Extract<Exercise, { type: T }>;

export function GrammarCard({ ex, onDone }: ExProps<Of<'grammar'>>) {
  const { course } = useApp();
  const g = course.grammarById.get(ex.grammarId)!;
  const puzzle = useMemo(() => buildPuzzle(g, ex.drill, course), [ex.cardId, ex.drill]);
  const bank = useMemo(() => bankOf(puzzle), [puzzle]);
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [overruled, setOverruled] = useState(false);
  useEffect(() => { setOrder([]); setChecked(false); setOverruled(false); }, [puzzle]);

  const placed = order.map((i) => bank[i]);
  const correct = isCorrect(puzzle, placed);
  const answer = puzzle.tiles.join('') + puzzle.end;
  const ready = order.length > 0;
  const check = () => { if (ready) setChecked(true); };
  const next = () => onDone(correct ? { correct: true, grade: Rating.Good } : overruled ? { correct: true, grade: Rating.Hard } : { correct: false, grade: Rating.Again });
  useKey(['Enter'], () => (checked ? next() : check()), [checked, ready, correct, overruled]);
  useKey(['Backspace'], () => !checked && setOrder((o) => o.slice(0, -1)), [checked]);

  const ok = correct || overruled;

  return (
    <div class="ex card-ex puzzle">
      <div class="prompt center">
        <span class="eyebrow">{checked ? g.title : 'Build the sentence'}</span>
        <p class="prompt-en puzzle-en">{puzzle.en}</p>
        <div class={`order-line han${checked ? (ok ? ' good' : ' bad') : ''}`} lang="zh-CN" aria-label="Your sentence" aria-live="polite">
          {order.length
            ? order.map((i) => <button class="token placed" onClick={() => !checked && setOrder(order.filter((x) => x !== i))} aria-label={`Remove ${bank[i]}`}>{bank[i]}</button>)
            : <span class="faint small" lang="en">Tap the words in order</span>}
          {order.length > 0 && puzzle.end && <span class="order-end">{puzzle.end}</span>}
        </div>
        {checked && (
          <div class="puzzle-reveal stack gap-2">
            {!correct && <p class="han answer-line" lang="zh-CN">{answer}</p>}
            <p class="small muted">{pinyin(answer, { toneSandhi: false })}</p>
            <p class="small"><span class="faint">Pattern</span> <span class="han">{g.pattern}</span></p>
          </div>
        )}
      </div>

      {!checked && (
        <div class="token-bank han" lang="zh-CN" role="group" aria-label="Word tiles">
          {bank.map((t, i) => <button class="token" disabled={order.includes(i)} onClick={() => setOrder([...order, i])}>{t}</button>)}
        </div>
      )}

      <Actions>
        {checked ? (
          <>
            <div class={`verdict ${ok ? 'good' : 'bad'}`} role="status">
              {ok ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
              <span>{correct ? 'Correct' : overruled ? 'Counted as correct' : 'Not quite'}</span>
            </div>
            <SentenceAudio zh={answer} />
            <span class="grow" />
            {!correct && !overruled && (
              <button class="btn btn-ghost btn-sm" onClick={() => setOverruled(true)} title="Use this when your word order is also valid Chinese">
                <ThumbsUp size={16} aria-hidden="true" /> Mine is also correct
              </button>
            )}
            <button class="btn btn-primary btn-lg" onClick={next} autoFocus>Continue <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        ) : (
          <>
            <button class="btn btn-ghost" onClick={() => setOrder(order.slice(0, -1))} disabled={!order.length}><Undo2 size={18} aria-hidden="true" /> Undo</button>
            <span class="grow" />
            <span class="small faint num hide-phone">{order.length} placed</span>
            <button class="btn btn-primary btn-lg" onClick={check} aria-disabled={!ready}>Check</button>
          </>
        )}
      </Actions>
    </div>
  );
}
