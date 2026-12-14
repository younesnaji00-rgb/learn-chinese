// Test results: headline score, change vs your last and best, per-skill breakdown, what to do next.
import { ArrowRight, RotateCcw } from 'lucide-preact';
import type { TestResult } from '../../core/testBuilder';
import type { Skill } from '../../core/types';
import { parseCardId } from '../../core/types';
import { reviewSession } from '../../core/session';
import { useApp } from '../store';
import { Bar } from '../parts/bits';
import { prefsOf } from '../plan';

const SKILL_NAME: Record<Skill, string> = { reading: 'Reading', listening: 'Listening', speaking: 'Speaking', writing: 'Writing', grammar: 'Grammar' };

export function Results({ result: r, prev, best, onDone }: { result: TestResult; prev?: TestResult; best?: TestResult; onDone: () => void }) {
  const ctx = useApp();
  const { course, state } = ctx;
  const title = r.kind === 'weekly' ? `Week ${r.week} test` : r.kind === 'mock' ? `HSK ${r.level} level test` : r.kind === 'skill' ? `HSK ${r.level} ${SKILL_NAME[r.skill!]} test` : 'Practice test';
  const total = Object.values(r.bySkill).reduce((a, s) => a + s!.total, 0);
  const right = Object.values(r.bySkill).reduce((a, s) => a + s!.right, 0);
  const delta = prev ? r.score - prev.score : null;
  const newBest = !best || r.score > best.score;
  const weakest = (Object.entries(r.bySkill) as [Skill, { right: number; total: number }][]).sort((a, b) => a[1].right / a[1].total - b[1].right / b[1].total)[0];
  const label = (id: string) => { const { kind, ref } = parseCardId(id); return kind === 'w' ? course.byId.get(+ref)?.h : kind === 'c' ? ref : course.grammarById.get(ref)?.title; };
  const reviewMissed = () => {
    const set = new Set(r.missed);
    ctx.run(reviewSession(course, state.deck, Date.now() + 60_000, prefsOf(ctx), 0, (id) => set.has(id)), '/');
  };
  return (
    <div class="session done-screen">
      <div class="done-card panel stack gap-5 results" aria-labelledby="res-h">
        <span class="eyebrow">{title}</span>
        <div class="row gap-5 wrap" style={{ alignItems: 'flex-end' }}>
          <h1 id="res-h" class="score num">{r.score}%</h1>
          <div class="stack gap-1">
            <span class="num">{right} of {total} right</span>
            <span class="small muted num">
              {delta === null ? 'First time you took this test' : `${delta >= 0 ? '+' : ''}${delta} points vs last time (${prev!.score}%)`}
              {best && !newBest ? ` · best ${best.score}%` : best ? ' · new personal best' : ''}
            </span>
          </div>
        </div>
        <div class="stack gap-3">
          {(Object.entries(r.bySkill) as [Skill, { right: number; total: number }][]).map(([s, v]) => (
            <div class="row gap-4">
              <span class="small" style={{ width: '88px' }}>{SKILL_NAME[s]}</span>
              <div class="grow"><Bar value={v.right / v.total} label={SKILL_NAME[s]} /></div>
              <span class="small num" style={{ width: '56px', textAlign: 'right' }}>{v.right}/{v.total}</span>
            </div>
          ))}
        </div>
        {r.missed.length > 0 ? (
          <div class="stack gap-2">
            <span class="eyebrow">Missed · back in your reviews</span>
            <p class="han missed-list" lang="zh-CN">{r.missed.slice(0, 40).map(label).join('　')}{r.missed.length > 40 ? ' …' : ''}</p>
            {weakest && weakest[1].right < weakest[1].total && <p class="small muted">Weakest skill this time: {SKILL_NAME[weakest[0]]}. Practise it from the level page.</p>}
          </div>
        ) : <p class="muted">No misses. Every item counted toward your skill bars.</p>}
        <div class="row gap-3 wrap">
          <span class="grow" />
          {r.missed.length > 0 && <button class="btn btn-secondary btn-lg" onClick={reviewMissed}><RotateCcw size={18} aria-hidden="true" /> Review missed now</button>}
          <button class="btn btn-primary btn-lg" onClick={onDone} autoFocus>Done <ArrowRight size={20} aria-hidden="true" /></button>
        </div>
      </div>
    </div>
  );
}
