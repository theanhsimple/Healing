"use client";

import { formatDay, MISSIONS } from "@/lib/game/missions";
import { energyScoreLabel, moodLabel, moodScoreLabel } from "@/lib/game/emotions";
import { AnswerView } from "./answer-view";
import { useJourney } from "./journey-context";

const STATUS: Record<string, string> = {
  completed: "Đã trả lời",
  in_progress: "Đang viết dở",
  skipped: "Đã bỏ qua",
};

/** The owner's link: everything she has answered, newest day first. Read-only. */
export function OwnerView() {
  const { state, snapshot } = useJourney();
  const opened = MISSIONS.filter((m) => snapshot.missions.find((s) => s.id === m.id)?.availability !== "locked").reverse();

  return (
    <section aria-labelledby="owner-title" className="rounded-2xl bg-surface p-4 shadow-[0_1px_2px_rgb(41_40_36/0.04),0_8px_24px_-12px_rgb(41_40_36/0.12)] sm:p-5 md:p-8">
      <p className="eyebrow text-muted">Chỉ mình bạn xem được</p>
      <h2 id="owner-title" className="mt-2 font-display text-display-sm font-medium">
        Câu trả lời của cô ấy
      </h2>
      <p className="mt-1 text-sm text-muted">Trang tự cập nhật mỗi phút. Ở link này bạn chỉ xem, không sửa được gì.</p>

      {opened.length === 0 ? (
        <p className="mt-6 rounded-xl bg-game-ivory px-5 py-8 text-center text-sm text-muted">
          Chưa có nhiệm vụ nào mở. Nhiệm vụ đầu tiên mở lúc 22:00 ngày 05/12.
        </p>
      ) : (
        <ol className="mt-6 flex flex-col divide-y divide-border">
          {opened.map((m) => {
            const p = state.progress[m.id];
            const c = state.checkins[m.id];
            const status = p ? STATUS[p.status] : undefined;
            return (
              <li key={m.id} className="py-5 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="eyebrow text-muted">Day {formatDay(m.day)}</p>
                  <p className="text-xs text-muted">{status ?? "Chưa chơi"}</p>
                </div>
                <h3 className="mt-1 font-display text-lg">{m.title}</h3>
                <p className="mt-1 text-sm text-muted">{m.prompt}</p>
                {p && p.status !== "skipped" && Object.keys(p.content).length ? (
                  <div className="mt-3">
                    <AnswerView mission={m} content={p.content} compact />
                  </div>
                ) : null}
                {c ? (
                  <p className="mt-3 text-sm">
                    <span className="text-muted">Cảm xúc: </span>
                    {c.moodLabels.map(moodLabel).join(", ")} · {moodScoreLabel(c.moodScore)} · {energyScoreLabel(c.energyScore)}
                    {c.note ? <span className="mt-1 block text-muted">“{c.note}”</span> : null}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
