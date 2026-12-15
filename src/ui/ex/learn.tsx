// Mini-lesson cards: meet a word, a character, or a grammar point.
import { useEffect, useRef, useState } from 'preact/hooks';
import { ArrowRight, Play, Eye, EyeOff } from 'lucide-preact';
import { useApp } from '../store';
import { Hanzi } from '../parts/bits';
import { Pinyin } from '../parts/pinyin';
import { SayButton, SentenceAudio, Actions, useKey } from './common';
import { createWriter } from '../../writing/strokeQuiz';
import { StrokeBreakdown } from '../parts/copybook';
import { useCharData } from './write';
import { Components } from '../parts/Components';

const POS: Record<string, string> = { 名: 'noun', 动: 'verb', 形: 'adjective', 副: 'adverb', 代: 'pronoun', 数: 'number', 量: 'measure word', 介: 'preposition', 连: 'conjunction', 助: 'particle', 叹: 'interjection', 拟声: 'onomatopoeia', 前缀: 'prefix', 后缀: 'suffix' };

function strokeColors() {
  const cs = getComputedStyle(document.documentElement);
  return { strokeColor: cs.getPropertyValue('--text').trim(), outlineColor: cs.getPropertyValue('--line').trim(), radicalColor: cs.getPropertyValue('--primary').trim() };
}
export { resolveColor } from '../parts/colors';
import { resolveColor } from '../parts/colors';
export function writerColors() {
  const c = strokeColors();
  return { strokeColor: resolveColor(c.strokeColor), outlineColor: resolveColor(c.outlineColor), radicalColor: resolveColor(c.radicalColor), highlightColor: resolveColor(c.radicalColor), drawingColor: resolveColor(c.strokeColor) };
}

/** Animated stroke order for one character; tap to replay. */
export function StrokeAnim({ char, size = 120, autoplay = false }: { char: string; size?: number; autoplay?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const writer = useRef<ReturnType<typeof createWriter> | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.innerHTML = '';
    writer.current = createWriter(ref.current, char, { size, ...writerColors() });
    if (autoplay) setTimeout(() => writer.current?.animateCharacter(), 400);
  }, [char, size]);
  return (
    <button class="stroke-anim" onClick={() => writer.current?.animateCharacter()} aria-label={`Play stroke order of ${char}`}>
      <div ref={ref} class="grid-bg" style={{ width: `${size}px`, height: `${size}px` }} />
      <span class="tiny faint row gap-1"><Play size={12} aria-hidden="true" /> Stroke order</span>
    </button>
  );
}

export function LearnWord({ wordId, onDone, index, total }: { wordId: number; onDone: () => void; index?: number; total?: number }) {
  const { course, state } = useApp();
  const w = course.byId.get(wordId)!;
  const [showPy, setShowPy] = useState(true);
  useKey(['Enter', 'ArrowRight'], onDone, [wordId]);
  const sentences = w.s.map((id) => course.sentences[id]).filter(Boolean);
  const chars = [...w.h].filter((c) => /[㐀-鿿]/.test(c));
  return (
    <div class="ex learn">
      <div class="learn-main">
        <span class="eyebrow">New word{index && total ? ` · ${index} of ${total}` : ''} · HSK {w.l}</span>
        <Hanzi text={w.h} pn={w.pn} class="han-xl" colored={state.settings.toneColors} />
        <div class="row gap-3 wrap">
          <Pinyin pn={w.pn} class="pinyin-l" colored={state.settings.toneColors} />
          <SayButton text={w.h} auto />
        </div>
        <ul class="meanings">{w.m.slice(0, 3).map((m) => <li>{m}</li>)}</ul>
        {w.pos.length > 0 && <span class="small faint">{w.pos.map((p) => POS[p] ?? p).join(' · ')}{w.alt ? ` · also ${w.alt.join(', ')}` : ''}</span>}
      </div>
      <div class="learn-side stack gap-5">
        <div class="row gap-3 wrap">{chars.map((c) => <StrokeAnim char={c} size={chars.length > 2 ? 96 : 120} autoplay={chars.length === 1} />)}</div>
        <div class="stack gap-2">{[...new Set(chars)].map((c) => <Components char={c} compact />)}</div>
        {sentences.length > 0 && (
          <div class="stack gap-3">
            <div class="row between"><span class="eyebrow">Example</span>
              <button class="btn btn-ghost btn-sm" onClick={() => setShowPy(!showPy)}>{showPy ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />} Pinyin</button>
            </div>
            {sentences.map((s) => (
              <div class="example">
                <div class="row gap-2" style={{ alignItems: 'flex-start' }}>
                  <p class="han example-zh grow" lang="zh-CN">{highlight(s.zh, w.h)}</p>
                  <SentenceAudio zh={s.zh} path={s.a} />
                </div>
                {showPy && <p class="small muted">{s.py}</p>}
                <p class="small">{s.en}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <Actions><span class="grow" /><button class="btn btn-primary btn-lg" onClick={onDone} autoFocus>Next <ArrowRight size={20} aria-hidden="true" /></button></Actions>
    </div>
  );
}

export function highlight(text: string, word: string) {
  const i = text.indexOf(word);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{word}</mark>{text.slice(i + word.length)}</>;
}

export function LearnChar({ char, onDone }: { char: string; onDone: () => void }) {
  const { course, state } = useApp();
  const info = course.chars[char];
  const { data } = useCharData(char);
  const size = Math.max(200, Math.min(340, Math.round(innerHeight * 0.4), innerWidth - 32));
  useKey(['Enter', 'ArrowRight'], onDone, [char]);
  const words = course.words.filter((w) => w.h !== char && w.h.includes(char) && w.l <= Math.max(info?.l ?? 5, 2)).slice(0, 4);
  return (
    <div class="ex learn">
      <div class="learn-main">
        <span class="eyebrow">New character{info?.o ? ` · HSK ${info.l}` : ''}</span>
        <StrokeAnim char={char} size={size} autoplay />
      </div>
      <div class="learn-side stack gap-4">
        <div class="row gap-3"><span class="han han-m">{char}</span>{info?.p && <Pinyin pn={info.p} class="pinyin-l" colored={state.settings.toneColors} />}<SayButton text={char} /></div>
        {info?.m && <p>{info.m}</p>}
        <Components char={char} />
        {data && <div class="stack gap-2"><span class="eyebrow">Stroke order · {data.strokes.length}</span><StrokeBreakdown data={data} size={34} /></div>}
        {words.length > 0 && <div class="stack gap-2"><span class="eyebrow">In words</span>
          {words.map((w) => <p class="row gap-3"><span class="han" style={{ fontSize: 'var(--fs-20)' }}>{w.h}</span><span class="small muted">{w.p}</span><span class="small">{w.m[0]}</span></p>)}</div>}
        <p class="small faint">Watch the strokes. You'll write it in the copybook at the end of the lesson.</p>
      </div>
      <Actions>
        <span class="grow" />
        <button class="btn btn-primary btn-lg" onClick={onDone}>Next <ArrowRight size={20} aria-hidden="true" /></button>
      </Actions>
    </div>
  );
}

export function LearnGrammar({ grammarId, onDone }: { grammarId: string; onDone: () => void }) {
  const { course } = useApp();
  const g = course.grammarById.get(grammarId)!;
  useKey(['Enter', 'ArrowRight'], onDone, [grammarId]);
  return (
    <div class="ex learn grammar-learn">
      <div class="learn-main">
        <span class="eyebrow">Grammar · HSK {g.level}</span>
        <h1 class="han-title">{g.title}</h1>
        <p class="pattern han" lang="zh-CN">{g.pattern}</p>
        <p class="prose">{g.explanation}</p>
      </div>
      <div class="learn-side stack gap-4">
        <span class="eyebrow">Examples</span>
        {g.examples.map((e) => (
          <div class="example">
            <div class="row gap-2" style={{ alignItems: 'flex-start' }}><p class="han example-zh grow" lang="zh-CN">{e.zh}</p><SentenceAudio zh={e.zh} /></div>
            <p class="small muted">{e.py}</p>
            <p class="small">{e.en}</p>
          </div>
        ))}
      </div>
      <Actions><span class="grow" /><button class="btn btn-primary btn-lg" onClick={onDone}>Next <ArrowRight size={20} aria-hidden="true" /></button></Actions>
    </div>
  );
}
