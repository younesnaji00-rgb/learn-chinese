// Persistent progress in IndexedDB, plus JSON backup export/import.
import { get, set } from 'idb-keyval';
import type { Deck } from './srs';
import type { TestResult } from './testBuilder';
import type { Engine } from '../speech/recognizer';
import { dayNumber, dayToISO } from './schedule';

export interface Settings {
  startDate: string; // ISO date the course started
  engine: Engine;
  speaking: boolean; // include speaking exercises
  listening: boolean; // include audio exercises
  toneCheck: boolean; // analyse pitch while speaking
  retention: number; // FSRS target retention
  maxReviews: number; // daily review cap (0 = no cap)
  ttsRate: number;
  voiceRef: number; // learner's median pitch in Hz (learned automatically)
  theme: 'system' | 'light' | 'dark';
  toneColors: boolean;
  grid: 'tian' | 'mi'; // 田字格 or 米字格
  ink: 'brush' | 'pen';
  pressure: 0 | 1 | 2 | 3; // off, gentle, normal, strong
  stylusOnly: boolean; // ignore finger touches on the writing pad
}

export interface DayLog { reviews: number; correct: number; learned: number; minutes: number }

export interface AppState {
  version: 1;
  settings: Settings;
  deck: Deck;
  lessonsDone: number;
  tests: TestResult[];
  log: Record<string, DayLog>; // by ISO date
  streak: { last: string; count: number };
}

export function defaultState(now = new Date()): AppState {
  return {
    version: 1,
    settings: { startDate: dayToISO(dayNumber(now)), engine: 'auto', speaking: true, listening: true, toneCheck: true, retention: 0.9, maxReviews: 250, ttsRate: 0.85, voiceRef: 0, theme: 'system', toneColors: true, grid: 'tian', ink: 'brush', pressure: 2, stylusOnly: false },
    deck: {}, lessonsDone: 0, tests: [], log: {}, streak: { last: '', count: 0 },
  };
}

const KEY = 'hsk-sprint-state';

export async function loadState(): Promise<AppState> {
  const s = (await get(KEY)) as AppState | undefined;
  if (!s) return defaultState();
  const d = defaultState();
  return { ...d, ...s, settings: { ...d.settings, ...s.settings } };
}

let pending: AppState | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
/** Debounced save, so rapid reviews don't hammer IndexedDB. */
export function saveState(s: AppState) {
  pending = s;
  if (timer) return;
  timer = setTimeout(async () => { timer = null; if (pending) await set(KEY, pending); }, 400);
}
export async function flushState() { if (timer) { clearTimeout(timer); timer = null; } if (pending) await set(KEY, pending); }

export function exportBackup(s: AppState): Blob {
  return new Blob([JSON.stringify({ app: 'hsk-sprint', exported: new Date().toISOString(), state: s })], { type: 'application/json' });
}
export async function importBackup(file: File): Promise<AppState> {
  const j = JSON.parse(await file.text());
  if (j?.app !== 'hsk-sprint' || !j.state?.deck) throw new Error('This file is not an HSK Sprint backup.');
  const d = defaultState();
  return { ...d, ...j.state, settings: { ...d.settings, ...j.state.settings } };
}

export function logDay(s: AppState, patch: Partial<DayLog>, now = new Date()): AppState {
  const key = dayToISO(dayNumber(now));
  const cur = s.log[key] ?? { reviews: 0, correct: 0, learned: 0, minutes: 0 };
  const next: DayLog = { reviews: cur.reviews + (patch.reviews ?? 0), correct: cur.correct + (patch.correct ?? 0), learned: cur.learned + (patch.learned ?? 0), minutes: cur.minutes + (patch.minutes ?? 0) };
  const yesterday = dayToISO(dayNumber(now) - 1);
  const streak = s.streak.last === key ? s.streak : { last: key, count: s.streak.last === yesterday ? s.streak.count + 1 : 1 };
  return { ...s, log: { ...s.log, [key]: next }, streak };
}
