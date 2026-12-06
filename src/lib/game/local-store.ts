/**
 * A Little Game for Two — saved in this browser (localStorage).
 *
 * The site is a static export (GitHub Pages), so there is no server: the
 * player's answers and check-ins live on her own device. Nothing is sent
 * anywhere. One entry per mission, so a mission can never be completed twice.
 */
import type { ProgressStatus } from "./schedule";

export interface ResponseContent {
  text?: string;
  emoji?: string[];
  choices?: string[];
  color?: string;
  music?: { title?: string; url?: string };
}

export interface ProgressEntry {
  missionId: string;
  status: ProgressStatus;
  content: ResponseContent;
  startedAt: string | null;
  completedAt: string | null;
  updatedAt: string;
}

export interface CheckinEntry {
  missionId: string;
  day: number;
  recordedAt: string;
  updatedAt: string;
  moodLabels: string[];
  moodScore: number;
  energyScore: number;
  note: string | null;
}

export interface GameState {
  version: 1;
  progress: Record<string, ProgressEntry>;
  checkins: Record<string, CheckinEntry>;
}

const KEY = "lp-little-game:v1";
const EMPTY: GameState = { version: 1, progress: {}, checkins: {} };

let cache: GameState | null = null;
const listeners = new Set<() => void>();

function read(): GameState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as GameState) : null;
    cache = parsed?.version === 1 ? { ...EMPTY, ...parsed } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

export const gameStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) {
        cache = null;
        fn();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(fn);
      window.removeEventListener("storage", onStorage);
    };
  },
  get: read,
  getServer: () => EMPTY,
  /** Applies a change and saves it. Throws if the browser refuses to store it. */
  update(fn: (s: GameState) => GameState) {
    const next = fn(read());
    window.localStorage.setItem(KEY, JSON.stringify(next));
    cache = next;
    listeners.forEach((l) => l());
  },
};
