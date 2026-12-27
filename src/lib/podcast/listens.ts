/**
 * Podcast listen counts, kept in Supabase (table podcast_listens).
 *
 * The site is static, so the browser calls two database functions directly
 * with the public anon key (the same project as A Little Game for Two, but a
 * separate table). A listen is sent once someone has actually listened for
 * LISTEN_AFTER_SECONDS, at most once per device per episode every 12 hours.
 * Each listen also stores device type, OS, browser, the device's time zone and
 * language; the server adds the country. No IP address, no precise location.
 * If Supabase cannot be reached the counts are simply not shown.
 */

// Public values (the anon key is meant for browsers); the table itself is locked.
const URL_ = process.env.NEXT_PUBLIC_LITTLE_GAME_SUPABASE_URL || "https://wlpjtgtmkkcovnhiklak.supabase.co";
const ANON =
  process.env.NEXT_PUBLIC_LITTLE_GAME_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndscGp0Z3Rta2tjb3ZuaGlrbGFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0Nzk4NjAsImV4cCI6MjExMTA1NTg2MH0.j-LrJ61fdDMz5diFR516wLO79LNDwzxVQwJb6ky_ePo";

/** Seconds of real playback before a visit counts as a listen. */
export const LISTEN_AFTER_SECONDS = 30;
const REPEAT_AFTER_MS = 12 * 60 * 60 * 1000;
const SEEN_KEY = (slug: string) => `lp-podcast:listened:${slug}`;

type Counts = Record<string, number>;
type Status = "idle" | "loading" | "ready" | "error";

let counts: Counts | null = null;
let status: Status = "idle";
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function listensEnabled() {
  return process.env.NEXT_PUBLIC_PODCAST_LISTENS !== "off" && Boolean(URL_ && ANON);
}

async function rpc<T>(fn: string, body: unknown): Promise<T> {
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    keepalive: true,
    signal: AbortSignal.timeout(10_000),
    headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${fn} ${res.status}`);
  return (await res.json()) as T;
}

/** Fetch every episode's count once per page load. */
export function loadListenCounts() {
  if (status !== "idle" || !listensEnabled()) return;
  status = "loading";
  rpc<{ slug: string; listens: number }[]>("podcast_listen_counts", {})
    .then((rows) => {
      const next: Counts = { ...counts };
      for (const row of rows) next[row.slug] = Math.max(next[row.slug] ?? 0, Number(row.listens) || 0);
      counts = next;
      status = "ready";
    })
    .catch(() => {
      status = "error";
    })
    .finally(emit);
}

export const listenStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  /** The episode's count, or null while unknown (loading, offline, disabled). */
  get(slug: string): number | null {
    if (status !== "ready" || !counts) return null;
    return counts[slug] ?? 0;
  },
};

/** Count one listen of this episode from this device (deduplicated). */
export async function recordListen(slug: string) {
  if (!listensEnabled()) return;
  try {
    const last = Number(window.localStorage.getItem(SEEN_KEY(slug)) || 0);
    if (Date.now() - last < REPEAT_AFTER_MS) return;
    window.localStorage.setItem(SEEN_KEY(slug), String(Date.now()));
  } catch {
    // Storage blocked (private mode): still count, just without deduplication.
  }
  try {
    const total = await rpc<number | null>("podcast_listen", { p_slug: slug, p_meta: deviceInfo() });
    if (typeof total === "number" && counts) {
      counts = { ...counts, [slug]: Math.max(counts[slug] ?? 0, total) };
      emit();
    }
  } catch {
    // Offline: let a later visit try again.
    try {
      window.localStorage.removeItem(SEEN_KEY(slug));
    } catch {}
  }
}

/** Coarse, anonymous description of this device. */
export function deviceInfo() {
  const ua = navigator.userAgent;
  const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  const device =
    iPadOS || /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(ua) ? "mobile" : "desktop";
  const os = iPadOS || /iPad/.test(ua)
    ? "iPadOS"
    : /iPhone|iPod/.test(ua)
      ? "iOS"
      : /Android/.test(ua)
        ? "Android"
        : /CrOS/.test(ua)
          ? "ChromeOS"
          : /Windows/.test(ua)
            ? "Windows"
            : /Mac OS X|Macintosh/.test(ua)
              ? "macOS"
              : /Linux/.test(ua)
                ? "Linux"
                : "Other";
  const browsers: [RegExp, string][] = [
    [/Zalo/i, "Zalo"],
    [/FBAN|FBAV|FB_IAB/, "Facebook"],
    [/Messenger|FBMSGR/i, "Messenger"],
    [/Instagram/, "Instagram"],
    [/TikTok|musical_ly|BytedanceWebview/i, "TikTok"],
    [/coc_coc_browser/i, "Coc Coc"],
    [/SamsungBrowser/, "Samsung Internet"],
    [/EdgA?\/|EdgiOS/, "Edge"],
    [/OPR\/|Opera/, "Opera"],
    [/Firefox|FxiOS/, "Firefox"],
    [/Chrome|CriOS/, "Chrome"],
    [/Safari/, "Safari"],
  ];
  const browser = browsers.find(([re]) => re.test(ua))?.[1] ?? "Other";
  let timezone = "";
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  } catch {}
  return { device, os, browser, timezone, lang: navigator.language || "" };
}

export interface ListenStatsData {
  total: number;
  detailed: number;
  since: string | null;
  episodes: { slug: string; n: number }[];
  device: { k: string; n: number }[];
  os: { k: string; n: number }[];
  browser: { k: string; n: number }[];
  country: { k: string; n: number }[];
  timezone: { k: string; n: number }[];
  days: { d: string; n: number }[];
  recent: {
    slug: string;
    listened_at: string;
    device: string | null;
    os: string | null;
    browser: string | null;
    country: string | null;
    timezone: string | null;
    lang: string | null;
  }[];
}

/** Owner-only detail (null when the code is wrong). */
export function fetchListenStats(code: string) {
  return rpc<ListenStatsData | null>("podcast_listen_stats", { p_code: code });
}

export function formatListens(n: number) {
  return `${n.toLocaleString("vi-VN")} lượt nghe`;
}
