import type { ComponentChildren } from 'preact';
import { toneOf } from './pinyin';

export function Bar({ value, label, ok }: { value: number; label?: string; ok?: boolean }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div class={`bar${ok ? ' ok' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={label}>
      <i style={{ width: `${pct}%` }} />
    </div>
  );
}

export const pct = (v: number) => `${Math.round(v * 100)}%`;
export const fmt = (n: number) => n.toLocaleString('en-US');

/** Hanzi with each character coloured by its tone (the pinyin beside it carries the tone marks). */
export function Hanzi({ text, pn, class: cls = '', colored = true }: { text: string; pn?: string; class?: string; colored?: boolean }) {
  const tones = pn ? pn.split(' ').map(toneOf) : [];
  const chars = [...text];
  let ti = 0;
  return (
    <span class={`han ${cls}`} lang="zh-CN">
      {chars.map((c) => {
        const isHan = /[㐀-鿿]/.test(c);
        const t = isHan ? tones[ti++] : 0;
        return <span class={colored && t ? `t${t}` : ''}>{c}</span>;
      })}
    </span>
  );
}

export function Empty({ title, children }: { title: string; children?: ComponentChildren }) {
  return (
    <div class="stack gap-3" style={{ padding: 'var(--s-7) var(--s-5)', alignItems: 'flex-start' }}>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
