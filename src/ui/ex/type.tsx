// Type the Chinese with pinyin, like the computer-based HSK: letters in, pick characters from the candidate bar.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Check, X, ArrowRight, Volume2, Snail, Lightbulb, Delete } from 'lucide-preact';
import type { Exercise } from '../../core/exercises';
import type { Course, Word } from '../../core/types';
import { Rating } from '../../core/srs';
import { buildIme, candidates, stripPunct, typedCorrect, type Candidate, type ImeEntry } from '../../core/pinyinIme';
import { playSentence } from '../../speech/tts';
import { useApp } from '../store';
import { Pinyin } from '../parts/pinyin';
import { Actions, useSay, type ExProps } from './common';

type Ex = Extract<Exercise, { type: 'type' }>;

const imeCache = new WeakMap<Course, ImeEntry[]>();
export const imeFor = (c: Course) => { let i = imeCache.get(c); if (!i) imeCache.set(c, (i = buildIme(c))); return i; };
const HAN = /[㐀-鿿]/g;

export function TypeCard({ ex, mode, onDone }: ExProps<Ex>) {
  const { course, state } = useApp();
  const say = useSay();
  const ime = imeFor(course);
  const w = ex.word;
  const sentence = ex.sentenceId ? course.sentences[ex.sentenceId] : null;
  const target = sentence ? sentence.zh : w.h;
  const accepted = sentence ? [sentence.zh] : [w.h, ...(w.alt ?? [])];
  const [out, setOut] = useState('');
  const [buf, setBuf] = useState('');
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<null | { ok: boolean; also?: Word }>(null);
  const inp = useRef<HTMLInputElement>(null);
  const t0 = useRef(Date.now());
  const known = (e: ImeEntry) => (e.wordId ? !!state.deck[`w:${e.wordId}`] : !!state.deck[`c:${e.h}`]);
  const cands = useMemo(() => candidates(ime, buf, known, 16), [buf]);

  const play = (slow = false) => (sentence ? playSentence(sentence.zh, sentence.a, slow) : say(w.h, slow));
  useEffect(() => { t0.current = Date.now(); if (sentence) setTimeout(() => play(), 350); setTimeout(() => inp.current?.focus(), 100); }, [ex.cardId]);

  const pick = (c: Candidate) => { setOut((o) => o + c.h); setBuf((b) => b.slice(c.consumed)); inp.current?.focus(); };
  const onInput = (e: Event) => {
    let v = (e.target as HTMLInputElement).value;
    // a Chinese keyboard on the device commits characters directly: take them as they come
    const han = v.match(HAN);
    if (han) { setOut((o) => o + han.join('')); v = v.replace(HAN, ''); }
    v = v.replace(/[^a-zA-Z0-9üÜv: ']/g, '');
    if (/ $/.test(v)) { // space picks the first candidate
      const raw = v.trimEnd();
      const first = candidates(ime, raw, known, 1)[0];
      if (first) { setOut((o) => o + first.h); setBuf(raw.slice(first.consumed)); return; }
      v = raw;
    }
    setBuf(v);
  };
  const backspace = () => { if (buf) setBuf(buf.slice(0, -1)); else setOut([...out].slice(0, -1).join('')); inp.current?.focus(); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Backspace' && !buf && out) { e.preventDefault(); backspace(); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (result) next();
      else if (buf && cands[0]) pick(cands[0]);
      else if (!buf && out) check();
    }
  };

  const check = () => {
    if (buf || !out || result) return;
    let ok = typedCorrect(out, accepted);
    let also: Word | undefined;
    if (!ok && !sentence) {
      // another course word with the same meaning is right too (说 / 讲 …); we just wanted this one
      const mine = new Set(w.m.flatMap((m) => m.split(';').map((x) => x.trim())));
      also = course.words.find((x) => x.h === out && x.id !== w.id && x.m.some((m) => m.split(';').some((y) => mine.has(y.trim()))));
      ok = !!also;
    }
    setResult({ ok, also });
    say(target);
  };
  const next = () => {
    const ok = !!result?.ok;
    const slow = Date.now() - t0.current > (sentence ? 45000 : 20000);
    onDone({ correct: ok, grade: !ok ? Rating.Again : hint || result?.also || slow ? Rating.Hard : Rating.Good });
  };

  const tChars = [...stripPunct(target)];
  const mine = [...stripPunct(out)];
  return (
    <div class="ex card-ex type-ex">
      <div class="prompt center">
        <span class="eyebrow">{sentence ? 'Type the sentence you hear' : 'Type it in Chinese'}</span>
        {sentence ? (
          <>
            <div class="row gap-3">
              <button class="btn btn-quiet btn-lg play-lg" onClick={() => play()} aria-label="Play again"><Volume2 size={28} aria-hidden="true" /></button>
              <button class="btn btn-quiet btn-lg play-lg" onClick={() => play(true)} aria-label="Play slowly"><Snail size={24} aria-hidden="true" /></button>
            </div>
            <p class="muted">{sentence.en}</p>
          </>
        ) : (
          <p class="prompt-en">{w.m.slice(0, 2).join('; ').replace(/\((bound form|literary|coll\.|lit\.)\)\s*/g, '')}</p>
        )}
        {!sentence && <span class="tiny faint">{tChars.length} character{tChars.length > 1 ? 's' : ''}{w.pos.length ? ` · ${w.pos.join(', ')}` : ''}</span>}
        {hint && !result && <Pinyin pn={sentence ? '' : w.pn} class="pinyin-l" colored={state.settings.toneColors} />}

        <div class={`type-box${result ? (result.ok ? ' good' : ' bad') : ''}`} onClick={() => inp.current?.focus()}>
          <span class="han type-out" lang="zh-CN" aria-label="Your answer">
            {result && !result.ok
              ? mine.map((c, i) => <span class={c === tChars[i] ? '' : 'miss'}>{c}</span>)
              : out}
            {!result && <span class="type-buf" aria-hidden="true">{buf}</span>}
            {!result && <span class="caret" aria-hidden="true" />}
          </span>
          {!result && (out || buf) && <button class="icon-btn" onClick={(e) => { e.stopPropagation(); backspace(); }} aria-label="Delete"><Delete size={20} aria-hidden="true" /></button>}
        </div>
        <input ref={inp} class="type-input" value={buf} onInput={onInput} onKeyDown={onKey} disabled={!!result}
          aria-label="Type pinyin" placeholder={out ? '' : 'Type pinyin, e.g. nihao'} lang="en"
          autoComplete="off" autoCapitalize="none" autoCorrect="off" spellcheck={false} enterKeyHint="done" />
        {!result && (
          <div class="cands" role="listbox" aria-label="Characters for what you typed">
            {cands.length ? cands.map((c, i) => (
              <button role="option" aria-selected={i === 0} class={`cand${i === 0 ? ' first' : ''}`} onClick={() => pick(c)}>
                <span class="han" lang="zh-CN">{c.h}</span>
              </button>
            )) : <span class="tiny faint">{buf ? 'No match: check the spelling' : 'Characters appear here as you type. Space picks the first.'}</span>}
          </div>
        )}
        {!result && buf && cands.length > 0 && <span class="tiny faint">Tap the right characters for “{buf}” (Space picks the first)</span>}
        {result && (
          <div class="stack gap-2" style={{ alignItems: 'center' }}>
            {result.also && <p class="small">That's a word for it too: {result.also.p} · {result.also.m[0].split(';')[0]}. This card wanted:</p>}
            <span class="han han-m" lang="zh-CN">{target}</span>
            {sentence ? <span class="small muted">{sentence.py}</span> : <Pinyin pn={w.pn} class="pinyin-l" colored={state.settings.toneColors} />}
            {!sentence && <span class="small muted">{w.m[0]}</span>}
          </div>
        )}
      </div>
      <Actions>
        {!result ? (
          <>
            {mode === 'study' && !sentence && !hint && <button class="btn btn-ghost btn-sm" onClick={() => setHint(true)}><Lightbulb size={16} aria-hidden="true" /> Pinyin hint</button>}
            {mode === 'study' && !sentence && <button class="btn btn-ghost btn-sm" onClick={() => { setHint(true); play(); }}><Volume2 size={16} aria-hidden="true" /> Hear it</button>}
            <span class="grow" />
            <button class="btn btn-primary btn-lg type-check" disabled={!!buf || !out} onClick={check}>Check <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        ) : (
          <>
            <div class={`verdict ${result.ok ? 'good' : 'bad'}`} role="status">{result.ok ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}<span>{result.ok ? 'Correct' : 'Not quite'}</span></div>
            <span class="grow" />
            <button class="btn btn-primary btn-lg" onClick={next} autoFocus>Continue <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        )}
      </Actions>
    </div>
  );
}
