// Speech recognition: Chrome's Web Speech API (online, accurate) or Vosk (offline, works without Google).
import type { Recording } from './mic';

export type Engine = 'auto' | 'google' | 'offline';

interface SR extends EventTarget {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null;
}
type SRCtor = new () => SR;
const SRClass = (): SRCtor | undefined => (globalThis as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor }).SpeechRecognition ?? (globalThis as unknown as { webkitSpeechRecognition?: SRCtor }).webkitSpeechRecognition;

export const hasWebSpeech = () => !!SRClass();

/** Which engine to use right now. */
export function pickEngine(pref: Engine): 'google' | 'offline' {
  if (pref === 'offline') return 'offline';
  if (pref === 'google') return 'google';
  return hasWebSpeech() && navigator.onLine ? 'google' : 'offline';
}

export class RecognitionError extends Error { constructor(public code: string) { super(code); } }

/** One-shot Web Speech recognition in Mandarin. Resolves with up to 5 alternatives. */
export function recognizeOnline(timeoutMs = 7000): { result: Promise<string[]>; stop: () => void } {
  const C = SRClass();
  if (!C) return { result: Promise.reject(new RecognitionError('unsupported')), stop: () => {} };
  const r = new C();
  r.lang = 'zh-CN'; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
  let done = false;
  const result = new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => { if (!done) r.stop(); }, timeoutMs);
    r.onresult = (e) => {
      done = true; clearTimeout(timer);
      const alts: string[] = [];
      const res = e.results[0];
      for (let i = 0; i < res.length; i++) alts.push(res[i].transcript);
      resolve(alts);
    };
    r.onerror = (e) => { done = true; clearTimeout(timer); reject(new RecognitionError(e.error)); };
    r.onend = () => { clearTimeout(timer); if (!done) { done = true; resolve([]); } };
  });
  r.start();
  return { result, stop: () => { try { r.stop(); } catch { /* already stopped */ } } };
}

// ---------- offline (Vosk) ----------
type VoskModel = import('vosk-browser').Model;
let modelPromise: Promise<VoskModel> | null = null;
export const VOSK_MODEL_PATH = 'models/vosk-model-small-cn.tar.gz';

export function offlineModelUrl() { return `${import.meta.env.BASE_URL}${VOSK_MODEL_PATH}`; }

/** Is the offline model already downloaded (in the service-worker cache)? */
export async function offlineModelCached(): Promise<boolean> {
  if (!('caches' in globalThis)) return false;
  return !!(await caches.match(new URL(offlineModelUrl(), location.href).href));
}

function withTimeout<T>(p: Promise<T>, ms: number, code: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new RecognitionError(code)), ms);
    p.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

/** Does the server (or the cache) have the model file? Avoids Vosk hanging on a missing file. */
async function modelAvailable(url: string): Promise<boolean> {
  if ('caches' in globalThis && await caches.match(url)) return true;
  try { const r = await fetch(url, { method: 'HEAD', cache: 'no-store' }); return r.ok && !(r.headers.get('content-type') ?? '').includes('html'); } catch { return false; }
}

export function loadOfflineModel(): Promise<VoskModel> {
  if (!modelPromise) {
    const url = new URL(offlineModelUrl(), location.href).href;
    modelPromise = (async () => {
      if (!(await modelAvailable(url))) throw new RecognitionError('model-missing');
      const { createModel } = await import('vosk-browser');
      return withTimeout(createModel(url, -1), 90000, 'model-timeout');
    })();
    modelPromise.catch(() => { modelPromise = null; });
  }
  return modelPromise;
}

/** Recognize a finished recording with Vosk. */
export async function recognizeOffline(rec: Recording): Promise<string[]> {
  const model = await loadOfflineModel();
  const recognizer = new model.KaldiRecognizer(rec.sampleRate);
  return new Promise<string[]>((resolve) => {
    const timer = setTimeout(() => { recognizer.remove(); resolve([]); }, 8000);
    recognizer.on('result', (m) => {
      clearTimeout(timer);
      const text = ((m as unknown as { result?: { text?: string } }).result?.text ?? '').replace(/\s+/g, '');
      recognizer.remove();
      resolve(text ? [text] : []);
    });
    // feed in ~0.25 s chunks, then flush
    const step = Math.floor(rec.sampleRate / 4);
    for (let i = 0; i < rec.samples.length; i += step) recognizer.acceptWaveformFloat(rec.samples.slice(i, i + step), rec.sampleRate);
    // trailing silence helps Kaldi finalize
    recognizer.acceptWaveformFloat(new Float32Array(rec.sampleRate / 2), rec.sampleRate);
    recognizer.retrieveFinalResult();
  });
}
