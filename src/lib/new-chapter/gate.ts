/**
 * A New Chapter 2027 — the special episode's gate.
 *
 * The film is not part of this (public) site: it sits in a private Supabase
 * Storage bucket. A database function tells the browser the server time and
 * the release time, and gives the file's name only once the release time has
 * passed — or when the owner code is supplied (private preview). The browser
 * then asks Storage for a short-lived signed link to play it.
 */

// Public values (the anon key is meant for browsers); the bucket itself is private.
const URL_ = process.env.NEXT_PUBLIC_LITTLE_GAME_SUPABASE_URL || "https://wlpjtgtmkkcovnhiklak.supabase.co";
const ANON =
  process.env.NEXT_PUBLIC_LITTLE_GAME_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndscGp0Z3Rta2tjb3ZuaGlrbGFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0Nzk4NjAsImV4cCI6MjExMTA1NTg2MH0.j-LrJ61fdDMz5diFR516wLO79LNDwzxVQwJb6ky_ePo";
const BUCKET = "new-chapter";
const HEADERS = { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" };

/** 00:00 on 1 January 2027 in Vietnam (UTC+7) — shown until the server answers. */
export const RELEASE_AT = Date.parse("2027-01-01T00:00:00+07:00");

const PREVIEW_KEY = "lp-new-chapter:code";
// The owner code from A Little Game for Two opens the preview too.
const GAME_CODE_KEY = "lp-little-game:code";

export interface Gate {
  /** Server clock minus this device's clock, in ms (so a wrong device clock cannot open it early). */
  clockOffset: number;
  releaseAt: number;
  released: boolean;
  /** True when the owner code was accepted. */
  preview: boolean;
  /** A playable link, when the film may be watched. */
  videoUrl: string | null;
}

/** The code from `?k=` (remembered on this device), or one saved earlier. */
export function readPreviewCode(): string | null {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("k")?.trim();
    if (fromUrl) {
      window.localStorage.setItem(PREVIEW_KEY, fromUrl);
      return fromUrl;
    }
    return window.localStorage.getItem(PREVIEW_KEY) ?? window.localStorage.getItem(GAME_CODE_KEY);
  } catch {
    return null;
  }
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${URL_}${path}`, {
    method: "POST",
    headers: HEADERS,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  return (await res.json()) as T;
}

type GateRow = { now: string; release_at: string; released: boolean; preview: boolean; path: string | null } | null;

export async function fetchGate(code: string | null): Promise<Gate> {
  const asked = Date.now();
  const row = await post<GateRow>("/rest/v1/rpc/new_chapter_gate", { p_code: code });
  if (!row) throw new Error("gate empty");
  const answered = Date.now();
  let videoUrl: string | null = null;
  if (row.path) {
    // A link that works for six hours: long enough to watch and re-watch without reloading.
    const signed = await post<{ signedURL: string }>(`/storage/v1/object/sign/${BUCKET}/${row.path}`, { expiresIn: 21_600 });
    videoUrl = `${URL_}/storage/v1${signed.signedURL}`;
  }
  return {
    clockOffset: Date.parse(row.now) - (asked + answered) / 2,
    releaseAt: Date.parse(row.release_at),
    released: row.released,
    preview: row.preview,
    videoUrl,
  };
}
