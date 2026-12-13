"use client";

import { useState, useSyncExternalStore } from "react";
import { CatchUpPanel } from "./catch-up";
import { DailyMission } from "./daily-mission";
import { EmotionalJourney } from "./emotional-journey";
import { Finale } from "./finale";
import { JourneyDashboard } from "./journey-dashboard";
import { JourneyProvider, readNow, useJourney } from "./journey-context";
import { JourneyTimeline } from "./journey-timeline";
import { OwnerView } from "./owner-view";
import type { CloudState } from "@/lib/game/cloud";

const noop = () => () => {};

/**
 * The journey, entirely in the browser. Mobile: dashboard, today's mission,
 * then the timeline. Desktop: timeline left, Daily Mission right, charts below.
 */
export function JourneyApp() {
  // The page is pre-rendered; the clock and saved answers only exist in the browser.
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const [initialNow] = useState(() => (typeof window === "undefined" ? new Date(0) : readNow()));
  if (!hydrated) return <JourneySkeleton />;
  return (
    <JourneyProvider initialNow={initialNow}>
      <Journey />
    </JourneyProvider>
  );
}

function Journey() {
  const { snapshot, state, cloud, readOnly } = useJourney();
  if (readOnly) {
    return (
      <div className="flex flex-col gap-8 md:gap-10">
        <JourneyDashboard />
        <OwnerView />
        <EmotionalJourney />
      </div>
    );
  }
  const day20Done = state.progress["day-20"]?.status === "completed";
  const hasCheckins = Object.keys(state.checkins).length > 0;
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 md:gap-8">
      <JourneyDashboard />
      {snapshot.finaleVisible && day20Done ? <Finale /> : null}
      <DailyMission />
      <CatchUpPanel />
      {snapshot.finaleVisible && !day20Done ? <Finale /> : null}

      <Fold title="Xem cả 20 ngày" hint="Chạm vào một ngày để mở lại câu hỏi và câu trả lời của em.">
        <JourneyTimeline />
      </Fold>
      {hasCheckins ? (
        <Fold title="Cảm xúc của em qua các ngày">
          <EmotionalJourney compact />
        </Fold>
      ) : null}

      <p role="status" className="text-center text-xs text-muted">
        {saveNote(cloud)}
      </p>
    </div>
  );
}

/** A quiet section that stays closed until she wants it. */
function Fold({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl bg-surface shadow-[0_1px_2px_rgb(41_40_36/0.04),0_8px_24px_-12px_rgb(41_40_36/0.12)]">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 md:px-6 [&::-webkit-details-marker]:hidden">
        <span className="font-display text-xl">{title}</span>
        <span aria-hidden className="text-xl text-muted transition-transform duration-300 group-open:rotate-45">+</span>
      </summary>
      <div className="px-3 pb-5 md:px-4">
        {hint ? <p className="px-2 pb-3 text-sm text-muted">{hint}</p> : null}
        {children}
      </div>
    </details>
  );
}

function saveNote(cloud: CloudState) {
  if (cloud.role === "player") {
    if (cloud.status === "saving") return "Đang lưu…";
    if (cloud.status === "offline") return "Đã lưu trên máy này. Khi có mạng sẽ tự lưu lên.";
    return "Câu trả lời đã được lưu an toàn.";
  }
  if (cloud.status === "loading") return "Đang mở hành trình của bạn…";
  if (cloud.status === "offline") return "Chưa kết nối được. Câu trả lời vẫn lưu trên máy này, sẽ tự lưu lên khi có mạng.";
  return "Câu trả lời và cảm xúc được lưu riêng trên trình duyệt của thiết bị này.";
}

function JourneySkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang mở hành trình" className="flex flex-col gap-6">
      <div className="h-56 animate-pulse rounded-2xl bg-surface" />
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <div className="hidden h-96 animate-pulse rounded-2xl bg-surface/70 lg:block" />
        <div className="h-96 animate-pulse rounded-2xl bg-surface" />
      </div>
    </div>
  );
}
