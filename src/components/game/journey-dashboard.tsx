"use client";

import { cn } from "cn";
import { formatDay } from "@/lib/game/missions";
import { useJourney } from "./journey-context";

/** Where she is on the journey, in one glance: today's day, how many done, one mark per day. */
export function JourneyDashboard() {
  const { snapshot } = useJourney();
  const { counts } = snapshot;

  const headline =
    snapshot.phase === "before"
      ? "Hành trình sắp bắt đầu"
      : snapshot.phase === "ended"
        ? "Hành trình đã khép lại"
        : `Ngày ${formatDay(snapshot.headlineDay)} / ${counts.total}`;

  const sub =
    snapshot.phase === "before"
      ? "Câu hỏi đầu tiên mở lúc 22:00 ngày 05/12."
      : `Đã làm ${counts.completed} / ${counts.total} ngày` +
        (snapshot.phase === "active" ? ` · còn ${snapshot.daysRemaining} ngày tới Giáng sinh` : "");

  return (
    <section
      aria-labelledby="dashboard-title"
      className="rounded-2xl bg-surface p-5 shadow-[0_1px_2px_rgb(41_40_36/0.04),0_8px_24px_-12px_rgb(41_40_36/0.12)] md:p-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="dashboard-title" className="font-display text-display-sm font-medium [font-variant-numeric:lining-nums]">
          {headline}
        </h2>
        <p className="text-right text-xs text-muted">Kết thúc 24/12</p>
      </div>
      <p className="mt-1 text-sm text-muted">{sub}</p>

      <ol aria-label="20 ngày của hành trình" className="mt-4 grid grid-cols-20 gap-[3px]">
        {snapshot.missions.map((m) => (
          <li
            key={m.id}
            title={`Ngày ${formatDay(m.day)}`}
            className={cn(
              "h-1.5 rounded-full transition-colors duration-500",
              m.status === "completed"
                ? "bg-series-me"
                : m.status === "skipped"
                  ? "bg-game-secondary/40"
                  : m.isCatchUp
                    ? "bg-game-warm/60"
                    : m.isToday
                      ? "bg-game-warm"
                      : "bg-surface-secondary",
            )}
          >
            <span className="sr-only">
              Ngày {formatDay(m.day)}:{" "}
              {m.status === "completed" ? "đã làm" : m.availability === "locked" ? "chưa mở" : "chưa làm"}
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[0.6875rem] text-muted">
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-full bg-series-me" />Đã làm</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-full bg-game-warm/60" />Chưa làm</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-full bg-surface-secondary" />Chưa mở</span>
      </p>
    </section>
  );
}
