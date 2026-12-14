// App-wide state: the course, your progress, and the actions that change it.
import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { Course } from '../core/types';
import type { AppState } from '../core/store';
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
  lastResult?: TestResult;
}

export const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

export function navigate(path: string) {
  if (location.hash !== `#${path}`) location.hash = path;
}
