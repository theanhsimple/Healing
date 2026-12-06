"use client";

import { useState, useSyncExternalStore } from "react";
import { CatchUpPanel } from "./catch-up";
import { DailyMission } from "./daily-mission";
import { EmotionalJourney } from "./emotional-journey";
import { Finale } from "./finale";
import { JourneyDashboard } from "./journey-dashboard";
import { JourneyProvider, readNow, useJourney } from "./journey-context";
import { JourneyTimeline } from "./journey-timeline";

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
  const { snapshot, state } = useJourney();
  const day20Done = state.progress["day-20"]?.status === "completed";
  return (
    <div className="flex flex-col gap-8 md:gap-10">
      <JourneyDashboard />
      {snapshot.finaleVisible && day20Done ? <Finale /> : null}

      <div className="grid gap-8 lg:grid-cols-[minmax(18rem,22rem)_1fr] lg:gap-10">
        <div className="order-2 lg:order-1">
          <div className="lg:sticky lg:top-[calc(var(--header-height)+24px)] lg:max-h-[calc(100dvh-var(--header-height)-48px)] lg:overflow-y-auto lg:pr-2">
            <JourneyTimeline />
          </div>
        </div>
        <div className="order-1 flex min-w-0 flex-col gap-6 lg:order-2">
          <CatchUpPanel />
          <DailyMission />
        </div>
      </div>

      {snapshot.finaleVisible && !day20Done ? <Finale /> : null}
      <EmotionalJourney />
      <p className="text-center text-xs text-muted">
        Câu trả lời và cảm xúc được lưu riêng trên trình duyệt của thiết bị này, không gửi đi đâu cả.
      </p>
    </div>
  );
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
