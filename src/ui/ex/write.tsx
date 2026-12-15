// Handwriting, copybook style (字帖): trace a faint model, then half the strokes, then write from memory.
// Pressure ink with finger or stylus; every stroke is checked for shape, direction and order.
import { useEffect, useRef, useState } from 'preact/hooks';
import { ArrowRight, Lightbulb, RotateCcw, Check } from 'lucide-preact';
import type { Exercise, Round } from '../../core/exercises';
import { Rating } from '../../core/srs';
import { Components } from '../parts/Components';
import { useApp } from '../store';
import { Pinyin } from '../parts/pinyin';
import { Actions, SayButton, useKey, type ExProps } from './common';
import { loadCharData } from '../../writing/strokeQuiz';
import { gradeWriting } from '../../writing/grade';
import type { CharData } from '../../writing/geometry';
import type { StrokeVerdict } from '../../writing/matcher';
import { WritingPad, type PadApi, type PadResult } from '../parts/WritingPad';
import { CopybookCell, StrokeBreakdown } from '../parts/copybook';

type Of<T extends Exercise['type']> = Extract<Exercise, { type: T }>;

const ROUND_NAME: Record<Round, string> = { trace: 'Trace', half: 'Half', blank: 'From memory' };
const ROUND_TIP: Record<Round, string> = {
  trace: 'Write over the grey model, stroke by stroke. The dot shows where the next stroke starts.',
  half: 'Only some strokes are shown. Write all of them, in order.',
  blank: 'Write the whole character from memory.',
};
const MISS: Record<StrokeVerdict, string> = {
  ok: '', 'wrong-direction': 'Right stroke, wrong direction', 'wrong-order': "That's a later stroke. Check the order", 'wrong-shape': 'Not quite. Try that stroke again',
};

/** Pad size that fits the screen: full width on phones, beside the prompt on tablets. */
export function usePadSize() {
  const calc = () => {
    const w = innerWidth, h = innerHeight;
    if (w < 640) return Math.round(Math.max(220, Math.min(w - 32, h - 470)));
    return Math.round(Math.max(280, Math.min(440, h * 0.56, w * 0.42)));
  };
  const [size, setSize] = useState(calc);
  useEffect(() => { const on = () => setSize(calc()); addEventListener('resize', on); return () => removeEventListener('resize', on); }, []);
  return size;
}

export function useCharData(char: string) {
  const [data, setData] = useState<CharData | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { setData(null); setErr(false); loadCharData(char).then((d) => setData(d as CharData), () => setErr(true)); }, [char]);
  return { data, err };
}

export function WriteCard({ ex, mode, onDone }: ExProps<Of<'write'>>) {
  const { course, state } = useApp();
  const info = course.chars[ex.char];
  const rounds: Round[] = mode === 'test' ? ['blank'] : ex.rounds ?? ['blank'];
  const { data, err } = useCharData(ex.char);
  const size = usePadSize();
  const api = useRef<PadApi | null>(null);
  const [ri, setRi] = useState(0);
  const [inks, setInks] = useState<string[]>([]);
  const [last, setLast] = useState<PadResult | null>(null);
  const [stroke, setStroke] = useState(0);
  const [note, setNote] = useState('');
  const [attempt, setAttempt] = useState(0);
  const word = course.words.find((w) => w.h.includes(ex.char) && w.h.length > 1 && w.l <= (info?.l ?? 5));
  useEffect(() => { setRi(0); setInks([]); setLast(null); setStroke(0); setNote(''); }, [ex.cardId, attempt]);

  const finished = last !== null && ri === rounds.length - 1;
  const n = data?.strokes.length ?? 0;
  const grade = finished && last ? gradeWriting(last, n, rounds[rounds.length - 1] !== 'blank') : null;
  const ok = grade !== null && grade >= Rating.Hard;
  const revealModel = rounds[0] === 'trace' || finished; // in reviews and tests the model would give it away
  const round = rounds[ri];

  const onComplete = (r: PadResult) => {
    setInks((a) => { const b = [...a]; b[ri] = r.snapshot; return b; });
    setNote('');
    if (ri < rounds.length - 1) setTimeout(() => { setRi(ri + 1); setStroke(0); }, 550);
    else setLast(r);
  };
  const next = () => grade !== null && onDone({ correct: ok, grade });
  useKey(['Enter'], () => finished && next(), [finished, grade]);

  if (err) return <div class="ex"><p class="muted">No stroke data for {ex.char}.</p><Actions><span class="grow" /><button class="btn btn-primary btn-lg" onClick={() => onDone({ correct: true, skipped: true })}>Skip</button></Actions></div>;

  const settings = { grid: state.settings.grid ?? 'tian', ink: state.settings.ink ?? 'brush', pressure: state.settings.pressure ?? 2, stylusOnly: !!state.settings.stylusOnly } as const;

  return (
    <div class="ex write">
      <div class="write-prompt stack gap-4">
        <span class="eyebrow hide-phone">Write the character</span>
        <div class="row gap-3 wrap">{info?.p && <Pinyin pn={info.p} class="pinyin-l" colored={state.settings.toneColors} />}<SayButton text={word?.h ?? ex.char} /></div>
        <p class="prompt-en">{info?.m || word?.m[0]}</p>
        {word && <p class="small muted hide-phone">as in <span class="han">{word.h.replaceAll(ex.char, '＿')}</span> {word.p} · {word.m[0].split(';')[0]}</p>}

        {data && (
          <div class="copybook stack gap-2">
            <div class="cb-head">
              <span class="tiny faint">{revealModel ? 'Stroke order' : `${n} strokes`}</span>
              {revealModel && <StrokeBreakdown data={data} upTo={finished ? undefined : stroke} />}
            </div>
            <div class="cb-row" role="list" aria-label="Practice row">
              {revealModel && <CopybookCell data={data} kind="model" grid={settings.grid} label="Model" />}
              {rounds.map((r, i) => <CopybookCell data={data} kind={r} grid={settings.grid} ink={inks[i]} active={i === ri && !finished} label={`${ROUND_NAME[r]}${inks[i] ? ', done' : ''}`} />)}
            </div>
          </div>
        )}

        {!finished && (
          <div class="stack gap-1">
            {rounds.length > 1 && <p class="small"><span class="num faint">Round {ri + 1} of {rounds.length} · </span><strong>{ROUND_NAME[round]}</strong></p>}
            <p class="small muted">{ROUND_TIP[round]}</p>
            <p class={`small num${note ? ' warn-text' : ' faint'}`} role="status" aria-live="polite">{note || (n ? `Stroke ${Math.min(stroke + 1, n)} of ${n}` : '')}</p>
          </div>
        )}
      </div>

      <div class="write-pad" data-char={ex.char}>
        {data && !finished && (
          <WritingPad
            data={data} size={size} round={round} settings={settings}
            api={(a) => { api.current = a; }}
            onStroke={(d) => { setStroke(d); setNote(''); }}
            onMiss={(v, k) => setNote(k >= 2 ? `${MISS[v]}. Watch it once.` : MISS[v])}
            onComplete={onComplete}
          />
        )}
        {finished && data && (
          <div class="write-compare">
            <CopybookCell data={data} kind="model" grid={settings.grid} label="Model" />
            <CopybookCell data={data} kind="blank" grid={settings.grid} ink={inks[rounds.length - 1]} label="Your writing" />
          </div>
        )}
        {finished && <Components char={ex.char} compact />}
      </div>

      <Actions>
        {finished && last ? (
          <>
            <div class={`verdict ${ok ? 'good' : 'bad'}`} role="status">
              {ok && <Check size={20} aria-hidden="true" />}
              <span><span class="han">{ex.char}</span> · {last.mistakes === 0 && last.hints === 0 ? 'Perfect strokes' : `${last.mistakes} slip${last.mistakes === 1 ? '' : 's'}${last.hints ? `, ${last.hints} hint${last.hints > 1 ? 's' : ''}` : ''}`}</span>
            </div>
            <span class="grow" />
            {!ok && <button class="btn btn-secondary btn-lg" onClick={() => setAttempt((a) => a + 1)}><RotateCcw size={18} aria-hidden="true" /> Write again</button>}
            <button class="btn btn-primary btn-lg" onClick={next} autoFocus>Continue <ArrowRight size={20} aria-hidden="true" /></button>
          </>
        ) : (
          <>
            <button class="btn btn-secondary" onClick={() => api.current?.hint()}><Lightbulb size={18} aria-hidden="true" /> Hint</button>
            <button class="btn btn-ghost" onClick={() => { api.current?.restart(); setNote(''); }}><RotateCcw size={18} aria-hidden="true" /> Restart</button>
            <span class="grow" />
            <button class="btn btn-ghost" onClick={() => onDone({ correct: false, grade: Rating.Again })}>I don't know it</button>
          </>
        )}
      </Actions>
    </div>
  );
}
