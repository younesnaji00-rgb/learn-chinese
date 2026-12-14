// Flashcards: recognise (self-graded), multiple choice (meaning / listening / sentence), tones.
import { useEffect, useRef, useState } from 'preact/hooks';
import { Check, X, ArrowRight, Volume2, Snail } from 'lucide-preact';
import type { Exercise } from '../../core/exercises';
import { Rating, previewIntervals, formatInterval, type Grade } from '../../core/srs';
import { useApp } from '../store';
import { Hanzi } from '../parts/bits';
import { Pinyin, withTones } from '../parts/pinyin';
import { SayButton, Actions, useKey, useSay, type ExProps, SentenceAudio } from './common';
import { highlight } from './learn';
import { playSentence } from '../../speech/tts';

type Of<T extends Exercise['type']> = Extract<Exercise, { type: T }>;

/** Hanzi -> think -> reveal -> grade yourself (Again / Hard / Good / Easy). */
export function ReadCard({ ex, onDone }: ExProps<Of<'read'>>) {
  const { state, now, course } = useApp();
  const [shown, setShown] = useState(false);
  const say = useSay();
  const w = ex.word;
  const card = state.deck[ex.cardId];
  const iv = card ? previewIntervals(card, now()) : null;
  const reveal = () => { setShown(true); say(w.h); };
  const grade = (g: Grade) => onDone({ correct: g >= Rating.Hard, grade: g });
  useKey(['Space', 'Enter', '1', '2', '3', '4'], (k) => {
    if (!shown) return reveal();
    if (k === 'Space' || k === 'Enter') return grade(Rating.Good);
    grade([Rating.Again, Rating.Hard, Rating.Good, Rating.Easy][+k - 1] as Grade);
  }, [shown, ex.cardId]);
  const sent = w.s[0] ? course.sentences[w.s[0]] : null;
  return (
    <div class="ex card-ex">
      <div class="prompt center">
        <span class="eyebrow">What does it mean?</span>
        <Hanzi text={w.h} pn={shown ? w.pn : undefined} class="han-xl" colored={state.settings.toneColors} />
        {shown && (
          <div class="answer stack gap-3" style={{ alignItems: 'center' }}>
            <div class="row gap-3"><Pinyin pn={w.pn} class="pinyin-l" colored={state.settings.toneColors} /><SayButton text={w.h} /></div>
            <p class="answer-meaning">{w.m[0]}</p>
            {w.m[1] && w.m[1].length < 60 && <p class="small muted">{w.m[1]}</p>}
            {sent && <p class="small muted han" lang="zh-CN">{highlight(sent.zh, w.h)} <span class="faint" lang="en">{sent.en}</span></p>}
          </div>
        )}
      </div>
      <Actions>
        {!shown ? (
          <button class="btn btn-primary btn-lg grow" onClick={reveal} autoFocus>Show answer</button>
        ) : (
          <div class="grades">
            {([[Rating.Again, 'Again', 'Forgot'], [Rating.Hard, 'Hard', ''], [Rating.Good, 'Good', ''], [Rating.Easy, 'Easy', '']] as const).map(([g, label], i) => (
              <button class={`btn btn-lg grade g${g} ${g === Rating.Good ? 'btn-primary' : 'btn-secondary'}`} onClick={() => grade(g as Grade)}>
                <span>{label}</span>
                {iv && <span class="tiny num grade-iv">{formatInterval(iv[g as Grade])}</span>}
                <kbd class="sr-only">{i + 1}</kbd>
              </button>
            ))}
          </div>
        )}
      </Actions>
    </div>
  );
}

/** Four options, instant feedback. Used for meaning -> hanzi, audio -> hanzi, gap-fill and sentence listening. */
export function ChoiceCard({ ex, onDone }: ExProps<Of<'meaning'> | Of<'listen'> | Of<'sentence-read'> | Of<'sentence-listen'>>) {
  const { course } = useApp();
  const say = useSay();
  const [picked, setPicked] = useState<number | null>(null);
  const t0 = useRef(Date.now());
  const sentence = 'sentenceId' in ex ? course.sentences[ex.sentenceId] : null;
  const options: { key: string; node: preact.ComponentChildren; correct: boolean; reveal?: string }[] =
    ex.type === 'sentence-listen'
      ? ex.options.map((o) => ({ key: o, node: <span>{o}</span>, correct: o === ex.answer }))
      : ex.options.map((w) => ({
          key: String(w.id),
          node: ex.type === 'meaning' || ex.type === 'listen' || ex.type === 'sentence-read'
            ? <span class="stack gap-1" style={{ alignItems: 'center' }}><span class="han opt-han">{w.h}</span>{picked !== null && <span class="tiny muted">{w.p} · {w.m[0].split(';')[0]}</span>}</span>
            : null,
          correct: w.id === ex.word.id,
        }));
  const play = (slow = false) => {
    if (ex.type === 'listen') say(ex.word.h, slow);
    else if (sentence) playSentence(sentence.zh, sentence.a, slow);
  };
  useEffect(() => { t0.current = Date.now(); if (ex.type === 'listen' || ex.type === 'sentence-listen') setTimeout(() => play(), 300); }, [ex.cardId, ex.type]);
  const correctIdx = options.findIndex((o) => o.correct);
  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (ex.type === 'meaning' || ex.type === 'sentence-read') say(ex.word.h);
  };
  const next = () => {
    const ok = picked === correctIdx;
    const fast = Date.now() - t0.current < 4000;
    onDone({ correct: ok, grade: ok ? (fast ? Rating.Good : Rating.Hard) : Rating.Again });
  };
  useKey(['1', '2', '3', '4', 'Enter', 'Space'], (k) => {
    if (picked === null && /[1-4]/.test(k)) choose(+k - 1);
    else if (picked !== null && (k === 'Enter' || k === 'Space')) next();
  }, [picked, ex.cardId]);

  const prompt = (() => {
    switch (ex.type) {
      case 'meaning': return <><span class="eyebrow">Which word means</span><p class="prompt-en">{ex.word.m.slice(0, 2).join('; ')}</p></>;
      case 'listen': return <><span class="eyebrow">Which word do you hear?</span><ListenButtons onPlay={play} /></>;
      case 'sentence-listen': return <><span class="eyebrow">What does this sentence mean?</span><ListenButtons onPlay={play} />{picked !== null && sentence && <p class="han muted" lang="zh-CN">{sentence.zh}</p>}</>;
      case 'sentence-read': {
        const s = sentence!;
        const blanked = s.zh.replace(ex.word.h, '＿＿');
        return <><span class="eyebrow">Fill the gap</span><p class="han prompt-sentence" lang="zh-CN">{picked === null ? blanked : highlight(s.zh, ex.word.h)}</p><p class="muted">{s.en}</p></>;
      }
    }
  })();
  const ok = picked !== null && picked === correctIdx;
  return (
    <div class="ex card-ex">
      <div class="prompt center">{prompt}</div>
      <div class={`options${ex.type === 'sentence-listen' ? ' text-options' : ''}`} role="group" aria-label="Answers">
        {options.map((o, i) => {
          const state2 = picked === null ? '' : o.correct ? ' right' : i === picked ? ' wrong' : ' dim';
          return (
            <button class={`option${state2}`} onClick={() => choose(i)} aria-pressed={picked === i}>
              <span class="opt-key tiny faint" aria-hidden="true">{i + 1}</span>
              {o.node}
              {picked !== null && o.correct && <Check class="opt-mark" size={20} aria-label="correct" />}
              {picked !== null && !o.correct && i === picked && <X class="opt-mark" size={20} aria-label="your answer, wrong" />}
            </button>
          );
        })}
      </div>
      <Actions>
        {picked !== null ? (
          <>
            <div class={`verdict ${ok ? 'good' : 'bad'}`} role="status">
              {ok ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
              <span>{ok ? 'Correct' : 'Not quite'}{'word' in ex ? <> · <span class="han">{ex.word.h}</span> {ex.word.p}: {ex.word.m[0].split(';')[0]}</> : ''}</span>
            </div>
            <span class="grow" />
            {'word' in ex && <SayButton text={ex.word.h} />}
            <button class="btn btn-primary btn-lg" onClick={next} autoFocus>Continue <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        ) : <span class="small faint">Tap an answer</span>}
      </Actions>
    </div>
  );
}

function ListenButtons({ onPlay }: { onPlay: (slow?: boolean) => void }) {
  return (
    <div class="row gap-3">
      <button class="btn btn-quiet btn-lg play-lg" onClick={() => onPlay()} aria-label="Play again"><Volume2 size={28} aria-hidden="true" /></button>
      <button class="btn btn-quiet btn-lg play-lg" onClick={() => onPlay(true)} aria-label="Play slowly"><Snail size={24} aria-hidden="true" /></button>
    </div>
  );
}

/** Hear the word, pick its tones. Options show the same syllables with different tone marks. */
export function ToneCard({ ex, onDone }: ExProps<Of<'tone'>>) {
  const { state } = useApp();
  const say = useSay();
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => { setTimeout(() => say(ex.word.h), 300); }, [ex.cardId]);
  const correctIdx = ex.options.indexOf(ex.answer);
  const next = () => onDone({ correct: picked === correctIdx, grade: picked === correctIdx ? Rating.Good : Rating.Again });
  useKey(['1', '2', '3', '4', 'Enter', 'Space'], (k) => {
    if (picked === null && /[1-4]/.test(k)) setPicked(+k - 1);
    else if (picked !== null && (k === 'Enter' || k === 'Space')) next();
  }, [picked, ex.cardId]);
  const ok = picked === correctIdx;
  return (
    <div class="ex card-ex">
      <div class="prompt center">
        <span class="eyebrow">Which tones do you hear?</span>
        <div class="row gap-3">
          <button class="btn btn-quiet btn-lg play-lg" onClick={() => say(ex.word.h)} aria-label="Play again"><Volume2 size={28} aria-hidden="true" /></button>
          <button class="btn btn-quiet btn-lg play-lg" onClick={() => say(ex.word.h, true)} aria-label="Play slowly"><Snail size={24} aria-hidden="true" /></button>
        </div>
        {picked !== null && <Hanzi text={ex.word.h} pn={ex.word.pn} class="han-m" colored={state.settings.toneColors} />}
      </div>
      <div class="options" role="group" aria-label="Tone choices">
        {ex.options.map((o, i) => {
          const s = picked === null ? '' : i === correctIdx ? ' right' : i === picked ? ' wrong' : ' dim';
          return (
            <button class={`option${s}`} onClick={() => picked === null && setPicked(i)}>
              <span class="opt-key tiny faint" aria-hidden="true">{i + 1}</span>
              <span class="stack gap-1" style={{ alignItems: 'center' }}>
                <span class="pinyin-l">{withTones(ex.word.pn, o)}</span>
                <span class="tiny faint num">{[...o].map((d) => (d === '5' ? '·' : d)).join(' ')}</span>
              </span>
            </button>
          );
        })}
      </div>
      <Actions>
        {picked !== null ? (
          <>
            <div class={`verdict ${ok ? 'good' : 'bad'}`} role="status">{ok ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}<span>{ok ? 'Correct' : 'Not quite'} · <Pinyin pn={ex.word.pn} colored={state.settings.toneColors} /> {ex.word.m[0].split(';')[0]}</span></div>
            <span class="grow" />
            <button class="btn btn-primary btn-lg" onClick={next} autoFocus>Continue <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        ) : <span class="small faint">Tones 1–4; a dot is the neutral tone</span>}
      </Actions>
    </div>
  );
}

export { SentenceAudio };
