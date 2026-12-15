// App-wide state: the course, your progress, and the actions that change it.
import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Course } from '../core/types';
import type { AppState, Profile } from '../core/store';
import type { SessionSpec } from '../core/session';
import type { TestResult } from '../core/testBuilder';

export interface Ctx {
  course: Course;
  state: AppState;
  update: (fn: (s: AppState) => AppState) => void;
  /** start a session; `back` is the route to return to */
  run: (spec: SessionSpec, back?: string) => void;
  toast: (msg: string, action?: { label: string; run: () => void }) => void;
  now: () => number;
  /** the learner using the app now, and everyone on this device */
  profile: Profile;
  profiles: Profile[];
  switchProfile: (id: string) => void;
  /** show the "Who's learning?" screen */
  pickLearner: () => void;
  addProfile: (name: string, from?: { id: string; state: AppState }) => Promise<string>;
  renameProfile: (id: string, name: string) => Promise<void>;
  removeProfile: (id: string) => Promise<void>;
  linkProfile: (localId: string, remote: Profile) => Promise<void>;
  syncNow: () => Promise<string>;
  syncing: boolean;
  lastResult?: TestResult;
}

export const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

export function navigate(path: string) {
  if (location.hash !== `#${path}`) location.hash = path;
}
