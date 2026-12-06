"use client";

import { cn } from "cn";
import { formatDay } from "@/lib/game/missions";
import { useJourney } from "./journey-context";

/** Journey Dashboard: where she is on the journey, without pressure. */
export function JourneyDashboard() {
  const { snapshot } = useJourney();
  const { counts } = snapshot;

  const headline =
    snapshot.phase === "before"
      ? "Hành trình sắp bắt đầu"
      : snapshot.phase === "ended"
        ? "Hành trình đã khép lại"
        : `Day ${formatDay(snapshot.headlineDay)} / ${counts.total}`;

  const stats = [
    { label: "Hoàn thành", value: counts.completed },
    { label: "Đang chờ", value: counts.pending },
    { label: "Chơi bù", value: counts.catchUp },
    snapshot.phase === "finale" || snapshot.phase === "ended"
      ? { label: snapshot.phase === "finale" ? "Ngày cuối" : "Đã khép lại", value: "24/12" }
      : { label: "Ngày còn lại", value: snapshot.daysRemaining },
  ];

  return (
    <section aria-labelledby="dashboard-title" className="rounded-2xl bg-surface p-4 shadow-[0_1px_2px_rgb(41_40_36/0.04),0_8px_24px_-12px_rgb(41_40_36/0.12)] sm:p-5 md:p-8">
      <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-muted">Journey Dashboard</p>
          <h2 id="dashboard-title" className="mt-2 font-display text-display-md font-medium uppercase tracking-[0.04em] [font-variant-numeric:lining-nums]">
            {headline}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {counts.completed} of {counts.total} little moments completed
          </p>
        </div>
        <p className="text-sm text-muted md:text-right">
          Kết thúc: <span className="text-foreground">Christmas Eve · 24/12/2026</span>
        </p>
      </div>

      {/* A quiet journey line, not a score: one mark per day */}
      <ol aria-label="20 ngày của hành trình" className="mt-6 grid grid-cols-20 gap-[3px]">
        {snapshot.missions.map((m) => (
          <li
            key={m.id}
            title={`Day ${formatDay(m.day)}`}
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
              Day {formatDay(m.day)}: {m.status === "completed" ? "đã hoàn thành" : m.isCatchUp ? "chơi bù" : m.availability === "locked" ? "chưa mở" : "đang chờ"}
            </span>
          </li>
        ))}
      </ol>

      <dl className="mt-5 grid grid-cols-4 gap-x-3 border-t border-border pt-5 md:mt-6 md:pt-6">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="text-[0.6875rem] leading-tight text-muted sm:text-xs">{s.label}</dt>
            <dd className="mt-1.5 font-display text-2xl leading-none font-medium [font-variant-numeric:lining-nums_tabular-nums] md:text-3xl">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
