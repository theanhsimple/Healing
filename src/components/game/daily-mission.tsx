"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Lock, Undo2 } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { formatDay, type Mission } from "@/lib/game/missions";
import { formatCountdown, missionState, TONE_CLASS } from "@/lib/game/labels";
import { shortDate, type ScheduledMission } from "@/lib/game/schedule";
import { AnswerView } from "./answer-view";
import { EmotionCheckin } from "./emotion-checkin";
import { useAction, useJourney } from "./journey-context";
import { MissionIllustration } from "./mission-illustration";
import { ResponseComposer } from "./response-composer";

/** Daily Mission area: one main card, plus what comes next. */
export function DailyMission() {
  const { snapshot, selectedId, select, missionById, now } = useJourney();
  const current = selectedId ? missionById(selectedId) : null;

  if (!current) {
    return (
      <section id="daily-mission" aria-label="Nhiệm vụ hôm nay" className="scroll-mt-(--header-height)">
        <div className="rounded-2xl bg-surface p-8 text-center shadow-[0_8px_24px_-12px_rgb(41_40_36/0.12)]">
          <p className="font-display text-display-sm">
            {snapshot.phase === "before"
              ? "Hành trình bắt đầu lúc 22:00 ngày 05/12."
              : snapshot.counts.completed + snapshot.counts.skipped === snapshot.counts.total
                ? "Em đã đi hết 20 ngày rồi."
                : "Hôm nay em đã làm xong rồi."}
          </p>
          <p className="mt-2 text-sm text-muted">
            {snapshot.nextActivation
              ? `Câu hỏi tiếp theo mở lúc 22:00 (${formatCountdown(Date.parse(snapshot.nextActivation) - now.getTime())}).`
              : "Em có thể xem lại mọi câu trả lời ở mục “Xem cả 20 ngày”."}
          </p>
        </div>
      </section>
    );
  }

  // What to open after this card: today's question if it is waiting, else the next one.
  const todayOpen = snapshot.missions.find(
    (m) => m.isToday && m.availability === "open" && (m.status === "pending" || m.status === "in_progress"),
  );
  const nextId = todayOpen && todayOpen.id !== current.mission.id ? todayOpen.id : snapshot.upNext;
  const next = nextId && nextId !== current.mission.id ? missionById(nextId) : null;
  const doneHere = current.scheduled.status === "completed" || current.scheduled.status === "skipped";

  return (
    <section id="daily-mission" aria-label="Câu hỏi" className="flex scroll-mt-[calc(var(--header-height)+16px)] flex-col gap-3">
      <MissionCard key={current.mission.id} mission={current.mission} scheduled={current.scheduled} />
      {next && (doneHere || next.scheduled.isToday) ? (
        <button
          type="button"
          onClick={() => select(next.mission.id)}
          className={cn(
            "group flex min-h-14 items-center justify-between gap-4 rounded-xl px-5 py-3 text-left text-sm transition-colors",
            next.scheduled.isToday && next.scheduled.availability === "open"
              ? "bg-foreground text-surface hover:bg-foreground/85"
              : "border border-border bg-surface/60 hover:border-foreground/30",
          )}
        >
          <span>
            <span className="opacity-70">
              {next.scheduled.isToday && next.scheduled.availability === "open" ? "Câu hỏi hôm nay · " : "Tiếp theo · "}
            </span>
            Ngày {formatDay(next.mission.day)} · {next.mission.title}
            {next.scheduled.availability === "locked" ? <span className="opacity-70"> · mở lúc 22:00</span> : null}
          </span>
          <ArrowRight aria-hidden className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
        </button>
      ) : doneHere && snapshot.nextActivation ? (
        <p className="rounded-xl bg-surface/60 px-5 py-4 text-center text-sm text-muted">
          Hẹn em lúc 22:00 {snapshot.nextActivation.slice(0, 10) === snapshot.today ? "tối nay" : "tối mai"} với câu hỏi tiếp theo (
          {formatCountdown(Date.parse(snapshot.nextActivation) - now.getTime())}).
        </p>
      ) : null}
    </section>
  );
}

function MissionCard({ mission, scheduled }: { mission: Mission; scheduled: ScheduledMission }) {
  const { snapshot, state: game, now, select, actions } = useJourney();
  const progress = game.progress[mission.id];
  const checkin = game.checkins[mission.id];
  const state = missionState(scheduled);
  const locked = scheduled.availability === "locked";
  const status = scheduled.status;

  const [editing, setEditing] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const reopen = useAction();

  useEffect(() => {
    if (!justSaved) return;
    const t = window.setTimeout(() => setJustSaved(false), 3200);
    return () => window.clearTimeout(t);
  }, [justSaved]);

  const later = () => {
    const nextId = snapshot.upNext && snapshot.upNext !== mission.id ? snapshot.upNext : null;
    if (nextId) select(nextId);
    else document.getElementById("dashboard-title")?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const showComposer = !locked && (status === "pending" || status === "in_progress" || editing);

  return (
    <article
      aria-labelledby={`title-${mission.id}`}
      className="relative overflow-hidden rounded-2xl bg-surface shadow-[0_1px_2px_rgb(41_40_36/0.04),0_12px_32px_-16px_rgb(41_40_36/0.18)]"
    >
      <header className="flex flex-col gap-3 p-5 pb-0 md:p-8 md:pb-0">
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="eyebrow text-foreground">Ngày {formatDay(mission.day)}</span>
          <span>{shortDate(scheduled.date)}</span>
          <span className={cn("ml-auto rounded-full px-2.5 py-1 text-[0.6875rem] font-medium", TONE_CLASS[state.tone])}>
            {state.label}
          </span>
        </div>
        <div className="flex items-start gap-5">
          <h2 id={`title-${mission.id}`} className="min-w-0 flex-1 font-display text-display-md font-medium text-balance">
            {mission.title}
          </h2>
          <MissionIllustration motif={mission.motif} chapter={mission.chapter} className="hidden sm:flex" />
        </div>
        <p className="text-lg leading-relaxed text-pretty">{mission.prompt}</p>
      </header>

      <div className="flex flex-col gap-6 p-5 md:p-8">
        {locked ? (
          <div className="flex items-center gap-4 rounded-xl bg-game-ivory p-4">
            <Lock aria-hidden className="size-5 shrink-0 text-muted" strokeWidth={1.5} />
            <p className="text-sm">
              Câu hỏi này mở lúc <strong className="font-medium">22:00 · {shortDate(scheduled.date)}</strong>
              <span className="text-muted"> · {formatCountdown(Date.parse(scheduled.unlockAt) - now.getTime())}</span>
            </p>
          </div>
        ) : null}

        {showComposer ? (
          <>
            <ResponseComposer
              mission={mission}
              content={progress?.content}
              completed={status === "completed"}
              onCompleted={() => {
                setEditing(false);
                setJustSaved(true);
              }}
              onLater={later}
              onCancelEdit={editing ? () => setEditing(false) : undefined}
            />
          </>
        ) : null}

        {status === "completed" && !editing ? (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl border border-border p-4 md:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-xs text-muted">Câu trả lời của em</p>
                <Button size="sm" variant="ghost" onClick={() => setEditing(true)}>
                  Chỉnh sửa
                </Button>
              </div>
              {progress ? <AnswerView mission={mission} content={progress.content} /> : null}
            </div>
          </div>
        ) : null}

        {status === "skipped" ? (
          <div className="flex flex-col gap-3 rounded-xl bg-game-ivory p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted">Em đã bỏ qua câu này. Không sao cả.</p>
            <Button size="sm" variant="outline" disabled={reopen.pending} onClick={() => reopen.run(() => actions.reopen(mission.id))}>
              <Undo2 aria-hidden /> Trả lời lại
            </Button>
          </div>
        ) : null}

        {(status === "completed" || status === "skipped") && !editing ? (
          <EmotionCheckin key={checkin?.updatedAt ?? "new"} missionId={mission.id} existing={checkin} />
        ) : null}

      </div>

      {justSaved ? <MomentSaved /> : null}
    </article>
  );
}

/** A soft seal that fades on its own. */
function MomentSaved() {
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-0 top-6 z-10 flex justify-center px-4"
    >
      <div className="flex animate-moment-saved items-center gap-3 rounded-full bg-foreground px-5 py-3 text-sm text-surface shadow-lg">
        <span aria-hidden className="flex size-6 animate-seal items-center justify-center rounded-full bg-game-warm text-xs text-foreground">
          ✦
        </span>
        <span className="font-display text-lg italic">Đã lưu câu trả lời của em</span>
      </div>
    </div>
  );
}
