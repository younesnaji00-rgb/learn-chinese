// Grammar drills: fill the gap, or put the words in order.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { ArrowRight, Check, X, Undo2 } from 'lucide-preact';
import type { Exercise } from '../../core/exercises';
import { shuffle } from '../../core/exercises';
import { Rating } from '../../core/srs';
import { useApp } from '../store';
import { Actions, SentenceAudio, useKey, type ExProps } from './common';

type Of<T extends Exercise['type']> = Extract<Exercise, { type: T }>;

export function GrammarCard({ ex, onDone }: ExProps<Of<'grammar'>>) {
  const { course } = useApp();
  const g = course.grammarById.get(ex.grammarId)!;
  const d = g.drills[ex.drill % g.drills.length];
  const [picked, setPicked] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const tokens = useMemo(() => (d.type === 'order' ? shuffleNot(d.tokens) : []), [ex.cardId, ex.drill]);
  useEffect(() => { setPicked(null); setOrder([]); setChecked(false); }, [ex.cardId, ex.drill]);

  const answerText = d.type === 'fill' ? d.zh.replace('___', d.answer) : d.tokens.join('');
  const correct = d.type === 'fill'
    ? picked !== null && d.options[picked] === d.answer
    : [d.tokens, ...(d.accept ?? [])].some((acc) => acc.join('') === order.map((i) => tokens[i]).join(''));
  const done = d.type === 'fill' ? picked !== null : checked;
  const next = () => onDone({ correct, grade: correct ? Rating.Good : Rating.Again });
  useKey(['Enter'], () => { if (done) next(); else if (d.type === 'order' && order.length === tokens.length) setChecked(true); }, [done, order.length]);

  return (
    <div class="ex card-ex">
      <div class="prompt center">
        <span class="eyebrow">{g.title}</span>
        {d.type === 'fill' ? (
          <p class="han prompt-sentence" lang="zh-CN">
            {d.zh.split('___').map((part, i, arr) => (
              <>{part}{i < arr.length - 1 && <span class={`gap${picked !== null ? (correct ? ' good' : ' bad') : ''}`}>{picked !== null ? d.options[picked] : '　　'}</span>}</>
            ))}
          </p>
        ) : (
          <div class={`order-line han${checked ? (correct ? ' good' : ' bad') : ''}`} lang="zh-CN" aria-label="Your sentence">
            {order.length ? order.map((i) => <button class="token placed" onClick={() => !checked && setOrder(order.filter((x) => x !== i))}>{tokens[i]}</button>) : <span class="faint small" lang="en">Tap the words in order</span>}
          </div>
        )}
        <p class="muted">{d.en}</p>
      </div>

      {d.type === 'fill' ? (
        <div class="options" role="group" aria-label="Answers">
          {d.options.map((o, i) => {
            const s = picked === null ? '' : o === d.answer ? ' right' : i === picked ? ' wrong' : ' dim';
            return <button class={`option${s}`} onClick={() => picked === null && setPicked(i)}><span class="opt-key tiny faint" aria-hidden="true">{i + 1}</span><span class="han opt-han">{o}</span></button>;
          })}
        </div>
      ) : (
        <div class="token-bank han" lang="zh-CN">
          {tokens.map((t, i) => <button class="token" disabled={order.includes(i) || checked} onClick={() => setOrder([...order, i])}>{t}</button>)}
        </div>
      )}

      <Actions>
        {done ? (
          <>
            <div class={`verdict ${correct ? 'good' : 'bad'}`} role="status">
              {correct ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
              <span>{correct ? 'Correct' : 'Answer:'} <span class="han">{answerText}</span></span>
            </div>
            <SentenceAudio zh={answerText} />
            <span class="grow" />
            <button class="btn btn-primary btn-lg" onClick={next} autoFocus>Continue <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        ) : d.type === 'order' ? (
          <>
            <button class="btn btn-ghost" onClick={() => setOrder(order.slice(0, -1))} disabled={!order.length}><Undo2 size={18} aria-hidden="true" /> Undo</button>
            <span class="grow" />
            <button class="btn btn-primary btn-lg" onClick={() => order.length === tokens.length ? setChecked(true) : undefined} aria-disabled={order.length !== tokens.length}>Check</button>
          </>
        ) : <span class="small faint">Pick the word that fits</span>}
      </Actions>
    </div>
  );
}

/** Shuffle, but never hand back the answer already in order. */
function shuffleNot(tokens: string[]) {
  let s = shuffle(tokens.map((_, i) => i));
  for (let k = 0; k < 5 && s.every((v, i) => v === i); k++) s = shuffle(s);
  return s.map((i) => tokens[i]);
}
