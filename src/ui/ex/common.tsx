import { useEffect, useRef } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { Volume2, Snail } from 'lucide-preact';
import type { Grade } from '../../core/srs';
import { speak, playSentence } from '../../speech/tts';
import { useApp } from '../store';

/** `parts`: for multi-question items (passages), how many of its questions were right. */
export interface ExResult { correct: boolean; grade?: Grade; skipped?: boolean; parts?: { right: number; total: number } }
export interface ExProps<E> { ex: E; mode: 'study' | 'test'; onDone: (r: ExResult) => void }

export function useSay() {
  const { state } = useApp();
  return (text: string, slow = false) => speak(text, slow ? 0.55 : state.settings.ttsRate);
}

export function SayButton({ text, label = 'Play', size = 'md', auto = false }: { text: string; label?: string; size?: 'md' | 'lg'; auto?: boolean }) {
  const say = useSay();
  useEffect(() => { if (auto) { const t = setTimeout(() => say(text), 250); return () => clearTimeout(t); } }, [text, auto]);
  return (
    <div class="row gap-2">
      <button class={`btn btn-quiet ${size === 'lg' ? 'btn-lg play-lg' : 'btn-sm'}`} onClick={() => say(text)} aria-label={`${label}: ${text}`}>
        <Volume2 size={size === 'lg' ? 28 : 18} aria-hidden="true" /> {size === 'lg' ? null : label}
      </button>
      <button class={`btn btn-quiet ${size === 'lg' ? 'btn-lg play-lg' : 'btn-sm'}`} onClick={() => say(text, true)} aria-label="Play slowly">
        <Snail size={size === 'lg' ? 24 : 18} aria-hidden="true" />
      </button>
    </div>
  );
}

export function SentenceAudio({ zh, path }: { zh: string; path?: string }) {
  return (
    <div class="row gap-1">
      <button class="icon-btn" onClick={() => playSentence(zh, path)} aria-label="Play sentence"><Volume2 size={18} aria-hidden="true" /></button>
      <button class="icon-btn" onClick={() => playSentence(zh, path, true)} aria-label="Play sentence slowly"><Snail size={18} aria-hidden="true" /></button>
    </div>
  );
}

/** Bottom action bar, in thumb reach. */
export function Actions({ children }: { children: ComponentChildren }) {
  return <div class="ex-actions">{children}</div>;
}

/** Enter/Space triggers `fn` (only when focus isn't in a text field). */
export function useKey(keys: string[], fn: (k: string) => void, deps: unknown[] = []) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT' || e.repeat) return;
      const k = e.key === ' ' ? 'Space' : e.key;
      if (keys.includes(k)) { e.preventDefault(); ref.current(k); }
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, deps);
}

export function Feedback({ ok, children }: { ok: boolean; children: ComponentChildren }) {
  return <div class={`feedback ${ok ? 'good' : 'bad'}`} role="status">{children}</div>;
}
