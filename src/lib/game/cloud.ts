/**
 * A Little Game for Two — keeps her answers in Supabase as well as on the device.
 *
 * The site is static (GitHub Pages), so the browser talks to Supabase directly
 * with the public anon key. The table is locked (RLS on, no policies); the only
 * way in is two database functions that check a secret code from the link:
 *   ?k=<her code>    plays, and every change is saved to Supabase
 *   ?k=<owner code>  views her journey, read-only
 * The plain link (no code) plays as her, since chat apps can drop "?k=".
 */
import { gameStore, type GameState, type ProgressEntry } from "./local-store";

// Public values (the anon key is meant for browsers); the database functions check the code.
const URL_ = process.env.NEXT_PUBLIC_LITTLE_GAME_SUPABASE_URL || "https://wlpjtgtmkkcovnhiklak.supabase.co";
const ANON =
  process.env.NEXT_PUBLIC_LITTLE_GAME_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndscGp0Z3Rta2tjb3ZuaGlrbGFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0Nzk4NjAsImV4cCI6MjExMTA1NTg2MH0.j-LrJ61fdDMz5diFR516wLO79LNDwzxVQwJb6ky_ePo";
const CODE_KEY = "lp-little-game:code";
const PLAYER_CODE = "em-gN8wJelQb3rI";

export type Role = "local" | "player" | "owner";
export type SyncStatus = "idle" | "loading" | "saving" | "saved" | "offline" | "denied";

export interface CloudState {
  role: Role;
  status: SyncStatus;
  /** Her journey as stored in Supabase (owner view only). */
  remote: GameState | null;
}

let cloud: CloudState = { role: "local", status: "idle", remote: null };
const listeners = new Set<() => void>();
function set(patch: Partial<CloudState>) {
  cloud = { ...cloud, ...patch };
  listeners.forEach((l) => l());
}

export const cloudStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  get: () => cloud,
  getServer: () => cloud,
};

export function cloudConfigured() {
  // Preview builds (GitHub Pages) set this so testing never touches her real answers.
  if (process.env.NEXT_PUBLIC_LITTLE_GAME_SYNC === "off") return false;
  return Boolean(URL_ && ANON);
}

/** The code from `?k=` (remembered on the device), or null. */
function readCode(): string | null {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("k")?.trim();
    if (fromUrl) {
      window.localStorage.setItem(CODE_KEY, fromUrl);
      return fromUrl;
    }
    // Chat apps can drop "?k=", so the plain link plays as her too.
    return window.localStorage.getItem(CODE_KEY) ?? PLAYER_CODE;
  } catch {
    return PLAYER_CODE;
  }
}

async function rpc<T>(fn: string, body: unknown, keepalive = false): Promise<T> {
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    keepalive,
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${fn} ${res.status}`);
  return (await res.json()) as T;
}

type Pulled = { role: "player" | "owner"; state: GameState; updated_at: string } | null;

/**
 * Merges two copies per mission so two devices never erase each other:
 * a finished answer beats an unfinished one, an answer with content beats an
 * empty one, otherwise the newest wins.
 */
export function mergeStates(a: GameState, b: GameState): GameState {
  const pick = <T extends { updatedAt: string }>(
    x: Record<string, T>,
    y: Record<string, T>,
    rank: (v: T) => number = () => 0,
  ) => {
    const out: Record<string, T> = { ...x };
    for (const [k, v] of Object.entries(y)) {
      const cur = out[k];
      if (!cur || rank(v) > rank(cur) || (rank(v) === rank(cur) && v.updatedAt > cur.updatedAt)) out[k] = v;
    }
    return out;
  };
  const progressRank = (p: ProgressEntry) =>
    (p.status === "completed" ? 2 : 0) + (Object.keys(p.content ?? {}).length ? 1 : 0);
  return {
    version: 1,
    progress: pick(a.progress ?? {}, b.progress ?? {}, progressRank),
    checkins: pick(a.checkins ?? {}, b.checkins ?? {}),
  };
}

let code: string | null = null;
let lastPushed = "";
let timer: number | undefined;
let started = false;

async function pull() {
  if (!code) return;
  const res = await rpc<Pulled>("little_game_pull", { p_code: code });
  if (!res) {
    // A mistyped or cut-off code must not block her: forget it and play as her.
    if (code !== PLAYER_CODE) {
      try {
        window.localStorage.removeItem(CODE_KEY);
      } catch {}
      code = PLAYER_CODE;
      return pull();
    }
    set({ role: "local", status: "denied" });
    return;
  }
  const remote = mergeStates({ version: 1, progress: {}, checkins: {} }, res.state ?? ({} as GameState));
  if (res.role === "owner") {
    set({ role: "owner", status: "saved", remote });
    return;
  }
  const merged = mergeStates(remote, gameStore.get());
  lastPushed = JSON.stringify(remote);
  if (JSON.stringify(merged) !== JSON.stringify(gameStore.get())) gameStore.update(() => merged);
  set({ role: "player" });
  await push();
}

async function push(keepalive = false) {
  if (cloud.role !== "player" || !code) return;
  const body = JSON.stringify(gameStore.get());
  if (body === lastPushed) {
    set({ status: "saved" });
    return;
  }
  set({ status: "saving" });
  try {
    const ok = await rpc<boolean>("little_game_push", { p_code: code, p_state: JSON.parse(body) }, keepalive);
    if (!ok) throw new Error("refused");
    lastPushed = body;
    if (JSON.stringify(gameStore.get()) === body) set({ status: "saved" });
  } catch {
    set({ status: "offline" });
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void push(), 15_000);
  }
}

/** Starts syncing once per page. Safe to call again. */
export function startCloudSync() {
  if (started || typeof window === "undefined" || !cloudConfigured()) return;
  code = readCode();
  if (!code) return;
  started = true;
  set({ status: "loading" });

  // Never write before one successful read, so a new device can't erase her answers.
  const load = () =>
    pull().catch(() => {
      set({ status: "offline" });
      if (cloud.role === "local") {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => void load(), 15_000);
      }
    });
  void load();

  gameStore.subscribe(() => {
    if (cloud.role !== "player") return;
    if (JSON.stringify(gameStore.get()) === lastPushed) return;
    window.clearTimeout(timer);
    set({ status: "saving" });
    timer = window.setTimeout(() => void push(), 600);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void push(true);
    else void load();
  });
  // The owner's page refreshes by itself while open.
  window.setInterval(() => {
    if (cloud.role === "owner" && document.visibilityState === "visible") void load();
  }, 60_000);
}
