"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { getMission, type Mission } from "@/lib/game/missions";
import {
  computeJourney,
  isPlayable,
  type JourneySnapshot,
  type ScheduledMission,
} from "@/lib/game/schedule";
import { gameStore, type CheckinEntry, type GameState, type ProgressEntry } from "@/lib/game/local-store";
import { cloudStore, startCloudSync, type CloudState } from "@/lib/game/cloud";
import {
  cleanCheckin,
  cleanResponse,
  hasContent,
  type CheckinInput,
  type ResponseInput,
} from "@/lib/game/validation";

export type Result = { ok: true } | { ok: false; error: string };

interface JourneyContextValue {
  state: GameState;
  cloud: CloudState;
  /** The owner's link: her journey, read-only. */
  readOnly: boolean;
  snapshot: JourneySnapshot;
  now: Date;
  selectedId: string | null;
  select: (missionId: string, opts?: { scroll?: boolean }) => void;
  missionById: (id: string) => { mission: Mission; scheduled: ScheduledMission } | null;
  actions: {
    start: (id: string) => Result;
    save: (id: string, input: ResponseInput, intent: "save" | "complete") => Result;
    skip: (id: string) => Result;
    reopen: (id: string) => Result;
    checkin: (id: string, input: CheckinInput) => Result;
  };
}

const JourneyContext = createContext<JourneyContextValue | null>(null);

export function useJourney() {
  const ctx = use(JourneyContext);
  if (!ctx) throw new Error("useJourney must be used inside <JourneyProvider>");
  return ctx;
}

const SAVE_FAILED: Result = {
  ok: false,
  error: "Trình duyệt chưa lưu được. Bạn kiểm tra chế độ ẩn danh hoặc bộ nhớ rồi thử lại nhé.",
};

/** Current time; `?now=` overrides it on localhost only, for testing. */
function readNow(): Date {
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    const override = new URLSearchParams(window.location.search).get("now");
    if (override) {
      const t = new Date(override);
      if (!Number.isNaN(t.getTime())) return new Date(t.getTime() + (Date.now() - loadedAt));
    }
  }
  return new Date();
}
const loadedAt = typeof window !== "undefined" ? Date.now() : 0;

export function JourneyProvider({ initialNow, children }: { initialNow: Date; children: React.ReactNode }) {
  const local = useSyncExternalStore(gameStore.subscribe, gameStore.get, gameStore.getServer);
  const cloud = useSyncExternalStore(cloudStore.subscribe, cloudStore.get, cloudStore.getServer);
  useEffect(() => startCloudSync(), []);
  const readOnly = cloud.role === "owner";
  const state = readOnly && cloud.remote ? cloud.remote : local;

  // A ticking clock: when 22:00 passes, the next mission simply opens.
  const [now, setNow] = useState(initialNow);
  useEffect(() => {
    const id = window.setInterval(() => setNow(readNow()), 15_000);
    const onVisible = () => document.visibilityState === "visible" && setNow(readNow());
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const statuses = useMemo(
    () => Object.fromEntries(Object.values(state.progress).map((p) => [p.missionId, p.status])),
    [state.progress],
  );
  const snapshot = useMemo(() => computeJourney(now, statuses), [now, statuses]);

  // Pin the card that opened first so finishing it shows the check-in, not the next card.
  // Today's question comes first; missed days wait in the list below it.
  const preferred = useMemo(() => {
    const today = snapshot.missions.find((m) => m.isToday && m.availability === "open");
    if (today && (today.status === "pending" || today.status === "in_progress")) return today.id;
    return snapshot.primary ?? snapshot.upNext;
  }, [snapshot]);
  const [chosen, setChosen] = useState<string | null>(() => preferred);
  const selectedId = chosen ?? preferred;

  const select = useCallback((missionId: string, opts?: { scroll?: boolean }) => {
    setChosen(missionId);
    if (opts?.scroll !== false) {
      requestAnimationFrame(() =>
        document.getElementById("daily-mission")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }, []);

  const missionById = useCallback(
    (id: string) => {
      const mission = getMission(id);
      const scheduled = snapshot.missions.find((m) => m.id === id);
      return mission && scheduled ? { mission, scheduled } : null;
    },
    [snapshot.missions],
  );

  const actions = useMemo(() => {
    const open = (id: string): { mission: Mission } | { error: string } => {
      const mission = getMission(id);
      if (!mission) return { error: "Không tìm thấy nhiệm vụ này." };
      if (!isPlayable(mission.day, readNow())) return { error: "Nhiệm vụ này mở lúc 22:00." };
      return { mission };
    };
    const write = (fn: (s: GameState) => GameState): Result => {
      if (cloudStore.get().role === "owner") return { ok: false, error: "Đây là link để xem, chỉ cô ấy mới trả lời được." };
      try {
        gameStore.update(fn);
        return { ok: true };
      } catch {
        return SAVE_FAILED;
      }
    };
    const stamp = () => readNow().toISOString();
    const setProgress = (s: GameState, entry: ProgressEntry): GameState => ({
      ...s,
      progress: { ...s.progress, [entry.missionId]: entry },
    });

    return {
      start(id: string): Result {
        const o = open(id);
        if ("error" in o) return { ok: false, error: o.error };
        return write((s) =>
          s.progress[id] && s.progress[id].status !== "pending"
            ? s
            : setProgress(s, { missionId: id, status: "in_progress", content: {}, startedAt: stamp(), completedAt: null, updatedAt: stamp() }),
        );
      },
      save(id: string, input: ResponseInput, intent: "save" | "complete"): Result {
        const o = open(id);
        if ("error" in o) return { ok: false, error: o.error };
        const cleaned = cleanResponse(o.mission, input);
        if (!cleaned.ok) return cleaned;
        if (intent === "complete" && !hasContent(cleaned.value)) {
          return { ok: false, error: "Chọn một cách trả lời bất kỳ (một màu, một biểu tượng, vài chữ…) hoặc bấm “Bỏ qua”." };
        }
        return write((s) => {
          const prev = s.progress[id];
          const completed = intent === "complete" || prev?.status === "completed";
          return setProgress(s, {
            missionId: id,
            status: completed ? "completed" : "in_progress",
            content: cleaned.value,
            startedAt: prev?.startedAt ?? stamp(),
            // Completing again keeps the first completion time.
            completedAt: completed ? (prev?.completedAt ?? stamp()) : null,
            updatedAt: stamp(),
          });
        });
      },
      skip(id: string): Result {
        const o = open(id);
        if ("error" in o) return { ok: false, error: o.error };
        return write((s) => {
          const prev = s.progress[id];
          if (prev?.status === "completed") return s;
          return setProgress(s, {
            missionId: id,
            status: "skipped",
            content: prev?.content ?? {},
            startedAt: prev?.startedAt ?? null,
            completedAt: null,
            updatedAt: stamp(),
          });
        });
      },
      reopen(id: string): Result {
        return write((s) => {
          const prev = s.progress[id];
          if (prev?.status !== "skipped") return s;
          return setProgress(s, { ...prev, status: "in_progress", updatedAt: stamp() });
        });
      },
      checkin(id: string, input: CheckinInput): Result {
        const o = open(id);
        if ("error" in o) return { ok: false, error: o.error };
        const cleaned = cleanCheckin(input);
        if (!cleaned.ok) return cleaned;
        return write((s) => {
          const prev = s.checkins[id];
          const entry: CheckinEntry = {
            missionId: id,
            day: o.mission.day,
            recordedAt: prev?.recordedAt ?? stamp(),
            updatedAt: stamp(),
            moodLabels: cleaned.value.mood_labels,
            moodScore: cleaned.value.mood_score,
            energyScore: cleaned.value.energy_score,
            note: cleaned.value.optional_note,
          };
          return { ...s, checkins: { ...s.checkins, [id]: entry } };
        });
      },
    };
  }, []);

  const value = useMemo(
    () => ({ state, cloud, readOnly, snapshot, now, selectedId, select, missionById, actions }),
    [state, cloud, readOnly, snapshot, now, selectedId, select, missionById, actions],
  );
  return <JourneyContext value={value}>{children}</JourneyContext>;
}

/** Runs an action with a friendly error message. */
export function useAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = useCallback((action: () => Result, onSuccess?: () => void) => {
    setError(null);
    startTransition(() => {
      const result = action();
      if (result.ok) onSuccess?.();
      else setError(result.error);
    });
  }, []);
  return { pending, error, setError, run };
}

export { readNow };
