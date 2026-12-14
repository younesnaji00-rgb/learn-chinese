// Speaking: say the word; the recognizer checks the sounds and the pitch tracker checks the tones.
import { useEffect, useRef, useState } from 'preact/hooks';
import { Mic, Square, ArrowRight, RotateCcw, Check, X, Eye } from 'lucide-preact';
import type { Exercise } from '../../core/exercises';
import { Rating, type Grade } from '../../core/srs';
import { useApp } from '../store';
import { Hanzi } from '../parts/bits';
import { Pinyin, markSyllable } from '../parts/pinyin';
import { Actions, SayButton, type ExProps } from './common';
import { MicRecorder, downsample, type Recording } from '../../speech/mic';
import { pickEngine, recognizeOnline, recognizeOffline, offlineModelCached, RecognitionError } from '../../speech/recognizer';
import { scoreSpeech, PASS_SCORE, type SpeechScore } from '../../speech/score';
import { analyseTones, semitones, type ToneReport } from '../../speech/pitch';

type Of<T extends Exercise['type']> = Extract<Exercise, { type: T }>;
type Phase = 'idle' | 'listening' | 'thinking' | 'result' | 'error';

interface Attempt { score: SpeechScore | null; tones: ToneReport | null; note?: string }

export function SpeakCard({ ex, onDone }: ExProps<Of<'speak'>>) {
  const { state, update } = useApp();
  const w = ex.word;
  const [phase, setPhase] = useState<Phase>('idle');
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [peek, setPeek] = useState(false);
  const [err, setErr] = useState('');
  const [level, setLevel] = useState(0);
  const stopRef = useRef<() => void>(() => {});
  const engine = pickEngine(state.settings.engine);
  const last = attempts[attempts.length - 1];
  const syllables = w.pn.split(' ').length;

  useEffect(() => { setAttempts([]); setPhase('idle'); setPeek(false); }, [ex.cardId]);

  async function start() {
    setErr('');
    const wantTones = state.settings.toneCheck && syllables <= 3;
    const rec = new MicRecorder();
    rec.onLevel = (v) => setLevel(Math.min(1, v * 8));
    let recording: Promise<Recording> | null = null;
    try {
      if (engine === 'offline' || wantTones) { await rec.start(); }
    } catch (e) {
      setPhase('error'); setErr(micError(e)); return;
    }
    setPhase('listening');
    try {
      let alts: string[] = [];
      if (engine === 'google') {
        const r = recognizeOnline();
        stopRef.current = () => r.stop();
        try { alts = await r.result; }
        catch (e) {
          if (e instanceof RecognitionError && e.code === 'audio-capture' && wantTones) {
            // this device can't share the mic: turn the parallel tone check off and ask to retry
            update((s) => ({ ...s, settings: { ...s.settings, toneCheck: false } }));
            await rec.stop();
            setPhase('error'); setErr('This device can\'t run speech recognition and the tone checker at the same time, so the tone checker is now off (Settings). Tap the mic again.');
            return;
          }
          throw e;
        }
        if (wantTones) recording = rec.stop();
      } else {
        // offline: record until silence (or tap), then recognise
        await new Promise<void>((resolve) => {
          let heard = false, quietSince = 0;
          const t0 = Date.now();
          const cap = setTimeout(resolve, 6500); // hard cap even if no audio frames arrive
          stopRef.current = () => { clearTimeout(cap); resolve(); };
          rec.onLevel = (v) => {
            setLevel(Math.min(1, v * 8));
            const loud = v > 0.02;
            if (loud) { heard = true; quietSince = 0; } else if (heard && !quietSince) quietSince = Date.now();
            if ((heard && quietSince && Date.now() - quietSince > 900) || Date.now() - t0 > 6000) { clearTimeout(cap); resolve(); }
          };
        });
        recording = rec.stop();
      }
      setPhase('thinking');
      const audio = recording ? downsample(await recording) : null;
      let note: string | undefined;
      if (engine === 'offline' && audio) {
        if (await offlineModelCached().catch(() => false)) {
          try { alts = await recognizeOffline(audio); } catch { note = 'The offline speech model could not be loaded. Only tones were checked.'; }
        } else note = 'Download the offline speech model in Settings → Speech to check words. Only tones were checked this time.';
      }
      const score = alts.length || engine === 'google' ? scoreSpeech(w.h, w.pn, alts, w.alt) : null;
      const tones = audio && wantTones && audio.samples.length > audio.sampleRate * 0.15 ? analyseTones(audio.samples, audio.sampleRate, w.pn, w.h, state.settings.voiceRef) : null;
      if (tones?.heard.length) {
        const ref = tones.speakerRef;
        update((s) => ({ ...s, settings: { ...s.settings, voiceRef: s.settings.voiceRef ? Math.round(s.settings.voiceRef * 0.8 + ref * 0.2) : Math.round(ref) } }));
      }
      setAttempts((a) => [...a, { score, tones, note }]);
      setPhase('result');
    } catch (e) {
      await rec.stop().catch(() => {});
      setPhase('error');
      setErr(e instanceof RecognitionError ? recognitionMessage(e.code) : String((e as Error)?.message ?? e));
    }
  }

  const best = attempts.reduce((b, a) => Math.max(b, a.score?.score ?? (a.tones && a.tones.correct.every(Boolean) ? 85 : a.tones ? 50 : 0)), 0);
  const passed = best >= PASS_SCORE;
  const finish = () => {
    let g: Grade = best >= 90 && attempts.length === 1 && !peek ? Rating.Good : best >= PASS_SCORE ? Rating.Good : best >= 60 ? Rating.Hard : Rating.Again;
    if (peek && g === Rating.Good) g = Rating.Hard;
    onDone({ correct: passed, grade: g });
  };

  return (
    <div class="ex card-ex speak">
      <div class="prompt center">
        <span class="eyebrow">Say it out loud</span>
        <Hanzi text={w.h} pn={peek || phase === 'result' ? w.pn : undefined} class="han-xl" colored={state.settings.toneColors} />
        {peek || phase === 'result'
          ? <div class="row gap-3"><Pinyin pn={w.pn} class="pinyin-l" colored={state.settings.toneColors} /><SayButton text={w.h} /></div>
          : <button class="btn btn-ghost btn-sm" onClick={() => setPeek(true)}><Eye size={16} aria-hidden="true" /> Show pinyin and audio</button>}
        <p class="small muted">{w.m[0].split(';')[0]}</p>
      </div>

      <div class="speak-zone">
        {phase === 'listening' ? (
          <button class="mic live" onClick={() => stopRef.current()} aria-label="Stop" style={{ '--lvl': level } as never}>
            <Square size={28} aria-hidden="true" />
          </button>
        ) : (
          <button class="mic" onClick={start} disabled={phase === 'thinking'} aria-label={attempts.length ? 'Try again' : 'Start speaking'}>
            {attempts.length ? <RotateCcw size={28} aria-hidden="true" /> : <Mic size={32} aria-hidden="true" />}
          </button>
        )}
        <span class="small muted">
          {phase === 'listening' ? (engine === 'google' ? 'Listening… speak now' : 'Recording… stops when you pause') : phase === 'thinking' ? 'Checking…' : attempts.length ? `Attempt ${attempts.length} of 3` : `Tap and say the word · ${engine === 'google' ? 'online recognition' : 'offline recognition'}`}
        </span>
        {phase === 'error' && <p class="feedback bad small prose" role="alert">{err}</p>}
        {phase === 'result' && last && <AttemptView a={last} pn={w.pn} />}
      </div>

      <Actions>
        {attempts.length > 0 && (
          <div class={`verdict ${passed ? 'good' : 'bad'}`} role="status">
            {passed ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
            <span class="num">{passed ? `Good pronunciation · ${best}%` : `${best}% · listen and try again`}</span>
          </div>
        )}
        <span class="grow" />
        {attempts.length === 0 && <button class="btn btn-ghost" onClick={() => onDone({ correct: false, skipped: true })}>Can't speak now</button>}
        {attempts.length > 0 && <button class={`btn btn-lg ${passed || attempts.length >= 3 ? 'btn-primary' : 'btn-secondary'}`} onClick={finish}>Continue <ArrowRight size={20} aria-hidden="true" /></button>}
      </Actions>
    </div>
  );
}

function AttemptView({ a, pn }: { a: Attempt; pn: string }) {
  return (
    <div class="attempt stack gap-3">
      {a.score && (
        <div class="stack gap-2" style={{ alignItems: 'center' }}>
          <div class="row gap-2 wrap" style={{ justifyContent: 'center' }}>
            {a.score.syllables.map((s, i) => {
              const ok = s.initial && s.final && s.tone;
              return (
                <span class={`syl ${ok ? 'good' : 'bad'}`} title={ok ? 'right' : !s.heard ? 'missing' : `${!s.initial ? 'initial ' : ''}${!s.final ? 'final ' : ''}${!s.tone ? 'tone' : ''}`}>
                  <span class="syl-py">{markSyllable(pn.split(' ')[i])}</span>
                  <span class="tiny">{ok ? 'ok' : !s.heard ? 'missing' : [!s.initial && 'start', !s.final && 'vowel', !s.tone && 'tone'].filter(Boolean).join(', ')}</span>
                </span>
              );
            })}
          </div>
          <span class="small muted">Heard: <span class="han">{a.score.heard || '(nothing)'}</span> {a.score.heardPinyin && `(${a.score.heardPinyin.split(' ').map(markSyllable).join(' ')})`}</span>
        </div>
      )}
      {a.tones && a.tones.heard.length > 0 && <ToneChart report={a.tones} />}
      {a.note && <p class="small warn-text">{a.note}</p>}
    </div>
  );
}

/** Your pitch per syllable (solid) over the target tone shape (dashed). */
function ToneChart({ report }: { report: ToneReport }) {
  const W = 420, H = 120, pad = 8;
  const voiced = report.frames.filter((f) => f.f0);
  if (!voiced.length) return null;
  const ref = report.speakerRef;
  const t0 = voiced[0].t, t1 = voiced[voiced.length - 1].t || t0 + 0.1;
  const x = (t: number) => pad + ((t - t0) / (t1 - t0 || 1)) * (W - 2 * pad);
  const y = (st: number) => H / 2 - Math.max(-9, Math.min(9, st)) * (H / 2 - pad) / 9;
  const n = report.expected.length;
  const SHAPES: Record<number, [number, number][]> = { 1: [[0, 4], [1, 4]], 2: [[0, -1], [1, 5]], 3: [[0, -2], [0.5, -7], [1, -2]], 4: [[0, 6], [1, -5]], 5: [[0.2, 0], [0.8, -1]] };
  const segW = (t1 - t0) / n;
  let path = '';
  let prev = -1;
  for (const f of report.frames) {
    if (f.t < t0 || f.t > t1) continue;
    if (!f.f0) { prev = -1; continue; }
    path += `${prev < 0 ? 'M' : 'L'}${x(f.t).toFixed(1)},${y(semitones(f.f0, ref)).toFixed(1)} `;
    prev = f.t;
  }
  return (
    <figure class="tone-chart">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Tones expected ${report.expected.join(' ')}, heard ${report.heard.map((h) => h.tone).join(' ')}`}>
        <line x1={0} x2={W} y1={H / 2} y2={H / 2} class="tc-mid" />
        {report.expected.map((t, i) => {
          const a = t0 + i * segW;
          const pts = SHAPES[t].map(([u, st]) => `${x(a + u * segW).toFixed(1)},${y(st).toFixed(1)}`).join(' ');
          return <polyline points={pts} class={`tc-target t${t}`} />;
        })}
        <path d={path} class="tc-you" />
      </svg>
      <figcaption class="row gap-3 wrap tiny" style={{ justifyContent: 'center' }}>
        {report.expected.map((t, i) => (
          <span class={report.correct[i] ? 'good-text' : 'bad-text'}>Syllable {i + 1}: tone {t === 5 ? 'neutral' : t} expected, {report.heard[i] ? `heard ${report.heard[i].tone === 5 ? 'neutral' : report.heard[i].tone}` : 'not heard'}</span>
        ))}
        <span class="faint">Tone check is an estimate</span>
      </figcaption>
    </figure>
  );
}

function micError(e: unknown): string {
  const name = (e as DOMException)?.name;
  if (name === 'NotAllowedError') return 'Microphone access is blocked. Allow it for this app in Chrome: tap the icon left of the address, then Permissions, then Microphone.';
  if (name === 'NotFoundError') return 'No microphone found.';
  return `The microphone couldn't start (${name || e}).`;
}
function recognitionMessage(code: string): string {
  switch (code) {
    case 'not-allowed': case 'service-not-allowed': return 'Speech recognition is blocked. Allow the microphone, or switch Settings → Speech to Offline.';
    case 'network': return 'Online recognition needs internet. Switch Settings → Speech to Offline, or reconnect.';
    case 'no-speech': return 'I didn\'t hear anything. Tap the mic and say the word.';
    case 'audio-capture': return 'The microphone is busy or unavailable.';
    case 'language-not-supported': return 'This device has no Mandarin recognition. Switch Settings → Speech to Offline.';
    case 'unsupported': return 'This browser has no built-in speech recognition. Switch Settings → Speech to Offline.';
    default: return `Speech recognition failed (${code}).`;
  }
}
