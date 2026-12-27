"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { LoaderCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchListenStats, listensEnabled, type ListenStatsData } from "@/lib/podcast/listens";

type Episode = { slug: string; no: string; title: string };
type Row = { k: string; n: number };

const STATS_KEY = "lp-podcast:stats-code";
// The owner code from A Little Game for Two works here too (already saved if the owner link was opened).
const GAME_CODE_KEY = "lp-little-game:code";
const VN_TIME = "Asia/Ho_Chi_Minh";

const DEVICE: Record<string, string> = { mobile: "Điện thoại", tablet: "Máy tính bảng", desktop: "Máy tính" };
const label = (k: string) => (k === "?" ? "Không rõ" : k === "Other" ? "Khác" : k);
const deviceLabel = (k: string) => DEVICE[k] ?? label(k);

function countryLabel(code: string | null) {
  if (!code || code === "?") return "Không rõ";
  try {
    return new Intl.DisplayNames(["vi"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}
const zoneLabel = (z: string | null) => (!z || z === "?" ? "Không rõ" : z.replaceAll("_", " "));
const when = (iso: string) =>
  new Intl.DateTimeFormat("vi-VN", { timeZone: VN_TIME, dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
const num = (n: number) => n.toLocaleString("vi-VN");

const noop = () => () => {};

function readStoredCode() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("k")?.trim();
    if (fromUrl) return fromUrl;
    return window.localStorage.getItem(STATS_KEY) ?? window.localStorage.getItem(GAME_CODE_KEY);
  } catch {
    return null;
  }
}

export function ListenStats({ episodes }: { episodes: Episode[] }) {
  // The saved code is read after hydration (the static HTML has none); a typed one wins.
  const stored = useSyncExternalStore(noop, readStoredCode, () => null);
  const [typed, setTyped] = useState<string | null>(null);
  const code = typed ?? stored;
  const [draft, setDraft] = useState("");
  const [edited, setEdited] = useState(false);
  const [data, setData] = useState<ListenStatsData | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "ready" | "denied" | "error">("idle");
  const [updated, setUpdated] = useState<Date | null>(null);

  // State changes only after the request answers (a first load shows as "idle" without data).
  const load = useCallback(async (c: string) => {
    try {
      const res = await fetchListenStats(c);
      if (!res) {
        setState("denied");
        setData(null);
        return;
      }
      try {
        window.localStorage.setItem(STATS_KEY, c);
      } catch {}
      setData(res);
      setUpdated(new Date());
      setState("ready");
    } catch {
      setState("error");
    }
  }, []);

  // Load as soon as there is a code, then refresh every minute while the page is visible.
  useEffect(() => {
    if (!code) return;
    const id = window.setTimeout(() => void load(code), 0);
    return () => window.clearTimeout(id);
  }, [code, load]);
  useEffect(() => {
    if (!code || state !== "ready") return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load(code);
    }, 60_000);
    return () => window.clearInterval(id);
  }, [code, state, load]);

  if (!listensEnabled()) {
    return <p className="mt-10 text-sm text-muted">Bộ đếm lượt nghe đang tắt trên bản xem thử này.</p>;
  }

  if (!code || state === "denied") {
    return (
      <form
        className="mt-10 flex max-w-md flex-col gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const c = draft.trim();
          if (!c) return;
          setEdited(false);
          setTyped(c);
          if (c === code) void load(c);
        }}
      >
        <label htmlFor="stats-code" className="text-sm text-foreground">
          Mã chủ trang
        </label>
        <p id="stats-code-hint" className="-mt-2 text-xs text-muted">
          Cùng mã trong link xem hành trình A Little Game for Two (phần sau <span className="font-mono">?k=</span>).
        </p>
        <input
          id="stats-code"
          type="password"
          autoComplete="off"
          aria-describedby="stats-code-hint"
          aria-invalid={state === "denied" && !edited}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setEdited(true);
          }}
          className="h-11 border border-border bg-surface px-3 text-sm outline-none focus-visible:border-accent"
        />
        {state === "denied" && !edited ? (
          <p role="alert" className="text-sm text-destructive">
            Mã chưa đúng. Kiểm tra lại link chủ trang của bạn.
          </p>
        ) : null}
        <Button type="submit" className="self-start">
          Xem thống kê
        </Button>
      </form>
    );
  }

  if (state === "loading" || (state === "idle" && !data)) {
    return (
      <p role="status" className="mt-10 flex items-center gap-2 text-sm text-muted">
        <LoaderCircle aria-hidden className="size-4 animate-spin" strokeWidth={1.5} />
        Đang tải thống kê…
      </p>
    );
  }

  if (state === "error" && !data) {
    return (
      <p role="alert" className="mt-10 flex items-center gap-3 text-sm text-destructive">
        Chưa kết nối được tới nơi lưu lượt nghe.
        <button
          type="button"
          onClick={() => {
            setState("loading");
            void load(code);
          }}
          className="underline underline-offset-4"
        >
          Thử lại
        </button>
      </p>
    );
  }

  if (!data) return null;

  const byEpisode = new Map(data.episodes.map((e) => [e.slug, e.n]));
  const episodeRows: Row[] = episodes.map((e) => ({ k: `Tập ${e.no} · ${e.title}`, n: byEpisode.get(e.slug) ?? 0 }));
  const titleOf = new Map(episodes.map((e) => [e.slug, `Tập ${e.no}`]));

  return (
    <div className="mt-12 flex flex-col gap-14">
      <div className="flex flex-wrap items-end justify-between gap-6 border-t border-border pt-8">
        <dl className="flex flex-wrap gap-x-12 gap-y-6">
          <div>
            <dt className="eyebrow text-muted">Tổng lượt nghe</dt>
            <dd className="mt-2 font-display text-display-lg tabular-nums">{num(data.total)}</dd>
          </div>
          <div>
            <dt className="eyebrow text-muted">30 ngày qua</dt>
            <dd className="mt-2 font-display text-display-lg tabular-nums">
              {num(data.days.reduce((a, d) => a + d.n, 0))}
            </dd>
          </div>
        </dl>
        <div className="flex items-center gap-3 text-xs text-muted">
          {updated ? <span>Cập nhật lúc {updated.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</span> : null}
          <button
            type="button"
            onClick={() => void load(code)}
            aria-label="Tải lại thống kê"
            title="Tải lại"
            className="inline-flex size-11 items-center justify-center rounded-sm transition-colors hover:bg-surface-secondary hover:text-foreground"
          >
            <RefreshCw aria-hidden className="size-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <DailyColumns days={data.days} now={updated?.getTime() ?? 0} />

      <BarList title="Theo tập" rows={episodeRows} keepOrder />

      <div className="grid gap-14 md:grid-cols-2">
        <BarList title="Thiết bị" rows={data.device.map((r) => ({ k: deviceLabel(r.k), n: r.n }))} />
        <BarList title="Hệ điều hành" rows={data.os.map((r) => ({ k: label(r.k), n: r.n }))} />
        <BarList title="Trình duyệt / ứng dụng" rows={data.browser.map((r) => ({ k: label(r.k), n: r.n }))} />
        <BarList title="Quốc gia" rows={data.country.map((r) => ({ k: countryLabel(r.k), n: r.n }))} />
        <BarList title="Múi giờ của máy" rows={data.timezone.map((r) => ({ k: zoneLabel(r.k), n: r.n }))} />
      </div>

      <section aria-labelledby="recent-title">
        <h2 id="recent-title" className="eyebrow border-b border-border pb-3 text-foreground">
          Lượt nghe gần nhất
        </h2>
        {data.recent.length === 0 ? (
          <p className="mt-6 text-sm text-muted">Chưa có lượt nghe nào được ghi lại.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="text-xs text-muted">
                <tr>
                  <th scope="col" className="py-2 pr-4 font-normal">Thời gian (giờ VN)</th>
                  <th scope="col" className="py-2 pr-4 font-normal">Tập</th>
                  <th scope="col" className="py-2 pr-4 font-normal">Thiết bị</th>
                  <th scope="col" className="py-2 pr-4 font-normal">Trình duyệt</th>
                  <th scope="col" className="py-2 font-normal">Vị trí ước tính</th>
                </tr>
              </thead>
              <tbody>
                {data.recent.map((r, i) => (
                  <tr key={`${r.listened_at}-${i}`} className="border-t border-border">
                    <td className="py-2.5 pr-4 tabular-nums whitespace-nowrap">{when(r.listened_at)}</td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">{titleOf.get(r.slug) ?? r.slug}</td>
                    <td className="py-2.5 pr-4">
                      {deviceLabel(r.device ?? "?")}
                      {r.os ? <span className="text-muted"> · {label(r.os)}</span> : null}
                    </td>
                    <td className="py-2.5 pr-4">{label(r.browser ?? "?")}</td>
                    <td className="py-2.5">
                      {countryLabel(r.country)}
                      {r.timezone ? <span className="text-muted"> · {zoneLabel(r.timezone)}</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function BarList({ title, rows, keepOrder = false }: { title: string; rows: Row[]; keepOrder?: boolean }) {
  const sorted = keepOrder ? rows : [...rows].sort((a, b) => b.n - a.n);
  const max = Math.max(1, ...sorted.map((r) => r.n));
  const total = sorted.reduce((a, r) => a + r.n, 0);
  return (
    <section aria-label={title}>
      <h2 className="eyebrow border-b border-border pb-3 text-foreground">{title}</h2>
      {sorted.length === 0 ? (
        <p className="mt-6 text-sm text-muted">Chưa có dữ liệu.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {sorted.map((r) => (
            <li key={r.k}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="min-w-0 truncate">{r.k}</span>
                <span className="shrink-0 tabular-nums text-muted">
                  {num(r.n)}
                  {!keepOrder && total > 0 ? <span> · {Math.round((r.n / total) * 100)}%</span> : null}
                </span>
              </div>
              <div aria-hidden className="mt-1.5 h-2 bg-surface-secondary">
                <div
                  className="h-full rounded-r-[4px] bg-accent transition-[width] duration-500 ease-soft"
                  style={{ width: `${(r.n / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Listens per day over the last 30 days (Vietnam time), one column per day. */
function DailyColumns({ days, now }: { days: { d: string; n: number }[]; now: number }) {
  const counts = new Map(days.map((d) => [d.d, d.n]));
  const fmtKey = new Intl.DateTimeFormat("en-CA", { timeZone: VN_TIME });
  const fmtShow = new Intl.DateTimeFormat("vi-VN", { timeZone: VN_TIME, day: "numeric", month: "numeric" });
  const series = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now - (29 - i) * 86_400_000);
    return { key: fmtKey.format(date), show: fmtShow.format(date), n: counts.get(fmtKey.format(date)) ?? 0 };
  });
  const max = Math.max(1, ...series.map((s) => s.n));
  return (
    <section aria-label="30 ngày gần đây">
      <h2 className="eyebrow border-b border-border pb-3 text-foreground">30 ngày gần đây</h2>
      <ol className="mt-6 flex h-32 items-end gap-[2px]">
        {series.map((s) => (
          <li
            key={s.key}
            title={`${s.show}: ${num(s.n)} lượt nghe`}
            className="group flex h-full min-w-0 flex-1 items-end"
          >
            <span className="sr-only">
              {s.show}: {num(s.n)} lượt nghe
            </span>
            <span
              aria-hidden
              className="block w-full rounded-t-[4px] bg-accent transition-opacity group-hover:opacity-70"
              style={{ height: s.n ? `${Math.max(4, (s.n / max) * 100)}%` : "1px", opacity: s.n ? undefined : 0.35 }}
            />
          </li>
        ))}
      </ol>
      <div aria-hidden className="mt-2 flex justify-between text-xs text-muted tabular-nums">
        <span>{series[0].show}</span>
        <span>Hôm nay</span>
      </div>
    </section>
  );
}
