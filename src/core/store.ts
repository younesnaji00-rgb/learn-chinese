// Persistent progress in IndexedDB, plus JSON backup export/import.
import { get, set, del } from 'idb-keyval';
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
  typing: boolean; // pinyin typing practice
  /** optional exam date per HSK level, ISO yyyy-mm-dd */
  exams?: Partial<Record<number, string>>;
  /** when each exam date was set: [day number, lessons done then]; the faster pace starts from there */
  examFrom?: Partial<Record<number, [number, number]>>;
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
    settings: { startDate: dayToISO(dayNumber(now)), engine: 'auto', speaking: true, listening: true, toneCheck: true, typing: true, retention: 0.9, maxReviews: 250, ttsRate: 0.85, voiceRef: 0, theme: 'system', toneColors: true, grid: 'tian', ink: 'brush', pressure: 2, stylusOnly: false },
    deck: {}, lessonsDone: 0, tests: [], log: {}, streak: { last: '', count: 0 },
  };
}

// ---------- learner profiles: each person's progress is stored separately ----------
export interface Profile { id: string; name: string }
export interface ProfileList { active: string; list: Profile[] }

const LEGACY_KEY = 'hsk-sprint-state';
const PROFILES_KEY = 'hsk-sprint-profiles';
const stateKey = (id: string) => `hsk-sprint-state:${id}`;
export const newProfileId = () => Math.random().toString(36).slice(2, 10);

/** The profile list; on first run after the update, the old single progress becomes profile "Me". */
export async function loadProfiles(): Promise<ProfileList> {
  const p = (await get(PROFILES_KEY)) as ProfileList | undefined;
  if (p?.list?.length) return p;
  const id = newProfileId();
  const legacy = await get(LEGACY_KEY);
  if (legacy) await set(stateKey(id), legacy);
  const fresh = { active: id, list: [{ id, name: 'Me' }] };
  await set(PROFILES_KEY, fresh);
  return fresh;
}
export async function saveProfiles(p: ProfileList) { await set(PROFILES_KEY, p); }
export async function deleteProfileData(id: string) { await del(stateKey(id)); }

let activeId = '';
export async function loadState(profileId: string): Promise<AppState> {
  await flushState();
  activeId = profileId;
  const s = (await get(stateKey(profileId))) as AppState | undefined;
  if (!s) return defaultState();
  const d = defaultState();
  return { ...d, ...s, settings: { ...d.settings, ...s.settings } };
}
export async function writeState(profileId: string, s: AppState) { await set(stateKey(profileId), s); }

let pending: { id: string; s: AppState } | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
/** Debounced save, so rapid reviews don't hammer IndexedDB. Always saves to the profile it was loaded for. */
export function saveState(s: AppState) {
  pending = { id: activeId, s };
  if (timer) return;
  timer = setTimeout(async () => { timer = null; const p = pending; pending = null; if (p) await set(stateKey(p.id), p.s); }, 400);
}
export async function flushState() {
  if (timer) { clearTimeout(timer); timer = null; }
  const p = pending; pending = null;
  if (p) await set(stateKey(p.id), p.s);
}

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
