// Exam-style passage: hear a dialogue (listening) or read a short text (reading), then answer its questions.
import { useEffect, useState } from 'preact/hooks';
import { Check, X, ArrowRight, Volume2, Snail, Square, Eye, Languages } from 'lucide-preact';
import { pinyin } from 'pinyin-pro';
import type { Exercise } from '../../core/exercises';
import { Rating } from '../../core/srs';
import { useApp } from '../store';
import { speakDialogue, stopSpeaking } from '../../speech/tts';
import { Actions, useKey, type ExProps } from './common';

type Ex = Extract<Exercise, { type: 'passage' }>;

/** Share of questions that must be right for the passage to count as passed. */
export const PASS_RATIO = 0.6;

export function PassageCard({ ex, mode, onDone }: ExProps<Ex>) {
  const { course, state } = useApp();
  const p = course.passageById.get(ex.passageId)!;
  const listening = ex.skill === 'listening';
  const [picks, setPicks] = useState<(number | null)[]>(() => p.questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const [playing, setPlaying] = useState(-1);
  const [showText, setShowText] = useState(!listening);
  const [py, setPy] = useState(false);
  const [en, setEn] = useState(false);

  const play = (slow = false) => {
    stopSpeaking();
    setTimeout(() => speakDialogue(p.lines, slow ? 0.6 : state.settings.ttsRate, setPlaying), 50);
  };
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    if (listening) t = setTimeout(() => play(), 400);
    return () => { clearTimeout(t); stopSpeaking(); };
  }, [ex.passageId]);

  const right = p.questions.filter((q, i) => picks[i] === q.answer).length;
  const total = p.questions.length;
  const allPicked = picks.every((x) => x !== null);
  const check = () => { if (allPicked) { setChecked(true); setShowText(true); setEn(true); } };
  const next = () => {
    stopSpeaking();
    const ratio = right / total;
    const correct = ratio >= PASS_RATIO;
    onDone({ correct, grade: ratio === 1 ? Rating.Good : correct ? Rating.Hard : Rating.Again, parts: { right, total } });
  };
  useKey(['Enter'], () => (checked ? next() : check()), [checked, allPicked, right]);

  const lineText = (l: string) => l.replace(/^([男女])[：:]\s*/, '');
  const speaker = (l: string) => /^男[：:]/.test(l) ? 'M' : /^女[：:]/.test(l) ? 'W' : '';

  return (
    <div class="ex passage-ex">
      <section class="passage-src stack gap-4" aria-label={listening ? 'Conversation' : 'Passage'}>
        <div class="row gap-2 wrap">
          <span class="eyebrow grow">{listening ? 'Listen to the conversation' : 'Read the passage'}{checked ? ` · ${p.title}` : ''}</span>
          {showText && <button class="btn btn-quiet btn-sm" aria-pressed={py} onClick={() => setPy(!py)}>Pinyin</button>}
          {checked && <button class="btn btn-quiet btn-sm" aria-pressed={en} onClick={() => setEn(!en)}><Languages size={16} aria-hidden="true" /> English</button>}
        </div>
        {listening && (
          <div class="row gap-3">
            <button class="btn btn-quiet btn-lg play-lg" onClick={() => (playing >= 0 ? (stopSpeaking(), setPlaying(-1)) : play())} aria-label={playing >= 0 ? 'Stop' : 'Play the conversation'}>
              {playing >= 0 ? <Square size={24} aria-hidden="true" /> : <Volume2 size={28} aria-hidden="true" />}
            </button>
            <button class="btn btn-quiet btn-lg play-lg" onClick={() => play(true)} aria-label="Play slowly"><Snail size={24} aria-hidden="true" /></button>
            <span class="small muted num" role="status">{playing >= 0 ? `Line ${playing + 1} of ${p.lines.length}` : 'Play as often as you like'}</span>
          </div>
        )}
        {listening && !showText && mode === 'study' && (
          <button class="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setShowText(true)}><Eye size={16} aria-hidden="true" /> Show the text</button>
        )}
        {showText && (
          <div class={`passage-text${p.type === 'dialogue' ? ' dialogue' : ''}`} lang="zh-CN">
            {p.lines.map((l, i) => (
              <div class={`pline${playing === i ? ' now' : ''}`}>
                {speaker(l) && <span class={`spk tiny ${speaker(l)}`} aria-label={speaker(l) === 'M' ? 'Man' : 'Woman'}>{speaker(l) === 'M' ? '男' : '女'}</span>}
                <div class="stack gap-1 grow">
                  <span class="han pzh">{lineText(l)}</span>
                  {py && <span class="small muted" lang="zh-Latn">{pinyin(lineText(l), { toneSandhi: false })}</span>}
                  {en && p.en[i] && <span class="small faint" lang="en">{p.en[i].replace(/^(Man|Woman):\s*/, '')}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section class="passage-qs stack gap-5" aria-label="Questions">
        {p.questions.map((q, qi) => {
          const pick = picks[qi];
          return (
            <fieldset class="pq stack gap-2">
              <legend class="stack gap-1">
                <span class="han pq-zh" lang="zh-CN"><span class="num faint">{qi + 1}. </span>{q.zh}</span>
                <span class="tiny muted">{q.en}</span>
              </legend>
              <div class="pq-opts" role="radiogroup" aria-label={`Question ${qi + 1}`}>
                {q.options.map((o, oi) => {
                  const st = !checked ? (pick === oi ? ' picked' : '') : oi === q.answer ? ' right' : pick === oi ? ' wrong' : ' dim';
                  return (
                    <button role="radio" aria-checked={pick === oi} class={`pq-opt${st}`} disabled={checked}
                      onClick={() => setPicks(picks.map((x, i) => (i === qi ? oi : x)))}>
                      <span class="faint num tiny" aria-hidden="true">{'ABCD'[oi]}</span>
                      <span class="stack" style={{ gap: 2 }}>
                        <span class="han" lang="zh-CN">{o}</span>
                        {checked && <span class="tiny muted">{q.optionsEn[oi]}</span>}
                      </span>
                      {checked && oi === q.answer && <Check size={18} class="pq-mark" aria-label="correct answer" />}
                      {checked && pick === oi && oi !== q.answer && <X size={18} class="pq-mark" aria-label="your answer, wrong" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          );
        })}
      </section>

      <Actions>
        {!checked ? (
          <>
            <span class="small muted num">{picks.filter((x) => x !== null).length} of {total} answered</span>
            <span class="grow" />
            <button class="btn btn-primary btn-lg" disabled={!allPicked} onClick={check}>Check answers <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        ) : (
          <>
            <div class={`verdict ${right / total >= PASS_RATIO ? 'good' : 'bad'}`} role="status">
              {right / total >= PASS_RATIO ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
              <span class="num">{right} of {total} right</span>
            </div>
            <span class="grow" />
            <button class="btn btn-primary btn-lg" onClick={next} autoFocus>Continue <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        )}
      </Actions>
    </div>
  );
}
