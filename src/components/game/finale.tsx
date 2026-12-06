"use client";

import { Music } from "lucide-react";
import { formatDay, getMission, MISSIONS } from "@/lib/game/missions";
import { moodLabel } from "@/lib/game/emotions";
import type { CheckinEntry } from "@/lib/game/local-store";
import { EmotionalJourney } from "./emotional-journey";
import { useJourney } from "./journey-context";
import { PostcardExport } from "./postcard-export";

const CLOSING =
  "Không phải ngày nào chúng ta cũng vui. Không phải điều gì cũng cần được giải thích. Nhưng thật đẹp khi có những khoảnh khắc chúng ta được là chính mình và vẫn có người muốn lắng nghe.";

/** Missions whose answers read as messages. */
const MESSAGE_DAYS = [10, 15, 18, 19, 20];

function topMoods(checkins: CheckinEntry[], n: number) {
  const counts = new Map<string, number>();
  for (const c of checkins) for (const l of c.moodLabels) counts.set(l, (counts.get(l) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, n);
}

/** Christmas Eve: “20 Little Moments. A Story We Shared.” */
export function Finale() {
  const { state, select } = useJourney();
  const done = Object.values(state.progress)
    .filter((p) => p.status === "completed")
    .sort((a, b) => (getMission(a.missionId)?.day ?? 0) - (getMission(b.missionId)?.day ?? 0));
  const checkins = Object.values(state.checkins);
  const songs = done.filter((p) => p.content.music).map((p) => ({ day: getMission(p.missionId)?.day ?? 0, ...p.content.music! }));
  const messages = MESSAGE_DAYS.map((d) => MISSIONS[d - 1])
    .map((m) => ({ mission: m, text: state.progress[m.id]?.status === "completed" ? state.progress[m.id]?.content.text : undefined }))
    .filter((x) => x.text);
  const moods = topMoods(checkins, 4);
  const day20Done = state.progress["day-20"]?.status === "completed";

  return (
    <section id="finale" aria-labelledby="finale-title" className="scroll-mt-(--header-height) rounded-3xl bg-surface px-5 py-12 md:px-12 md:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <p className="eyebrow text-muted">Christmas Eve · 24.12.2026</p>
        <h2 id="finale-title" className="mt-4 font-display text-display-lg font-medium text-balance">
          20 Little Moments. <em className="font-normal">A Story We Shared.</em>
        </h2>
        {!day20Done ? (
          <p className="mt-4 text-sm text-muted">
            Day 20 vẫn đang chờ. Phần tổng kết luôn ở đây, và sẽ trọn vẹn hơn khi bạn khép lại hành trình.
          </p>
        ) : null}
      </div>

      <dl className="mx-auto mt-10 grid max-w-xl grid-cols-2 gap-4 border-y border-border py-6 text-center [font-variant-numeric:lining-nums]">
        <div>
          <dt className="text-xs text-muted">Nhiệm vụ đã hoàn thành</dt>
          <dd className="font-display text-display-md">{done.length}<span className="text-lg text-muted">/20</span></dd>
        </div>
        <div>
          <dt className="text-xs text-muted">Lần check-in cảm xúc</dt>
          <dd className="font-display text-display-md">{checkins.length}</dd>
        </div>
      </dl>

      <div className="mx-auto mt-12 grid max-w-5xl gap-12 lg:grid-cols-2">
        <div>
          <h3 className="font-display text-display-sm">Những nhiệm vụ đáng nhớ</h3>
          {done.length ? (
            <ul className="mt-4 flex flex-col divide-y divide-border">
              {done.slice(-6).map((p) => {
                const m = getMission(p.missionId)!;
                return (
                  <li key={p.missionId}>
                    <button type="button" onClick={() => select(m.id)} className="flex min-h-12 w-full items-center gap-3 py-2 text-left text-sm hover:text-accent">
                      <span className="w-14 text-xs text-muted">Day {formatDay(m.day)}</span>
                      {m.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Chưa có nhiệm vụ nào được hoàn thành.</p>
          )}
        </div>

        <div>
          <h3 className="font-display text-display-sm">Những cảm xúc xuất hiện nhiều nhất</h3>
          {moods.length ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {moods.map(([id, n]) => (
                <li key={id} className="rounded-full bg-game-peach px-4 py-2 text-sm">
                  {moodLabel(id)} <span className="text-muted">· {n} lần</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">Chưa có check-in cảm xúc nào.</p>
          )}
        </div>
      </div>

      {songs.length ? (
        <div className="mx-auto mt-12 max-w-5xl">
          <h3 className="font-display text-display-sm">Những bài hát đã lưu</h3>
          <ul className="mt-4 flex flex-col gap-2">
            {songs.map((s) => (
              <li key={s.day} className="flex items-center gap-3 rounded-lg bg-game-ivory px-4 py-3 text-sm">
                <Music aria-hidden className="size-4 text-muted" strokeWidth={1.5} />
                <span className="flex-1">{s.title ?? s.url}</span>
                <span className="text-xs text-muted">Day {formatDay(s.day)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mx-auto mt-12 max-w-5xl">
        <EmotionalJourney compact />
      </div>

      {messages.length ? (
        <div className="mx-auto mt-12 max-w-3xl">
          <h3 className="font-display text-display-sm">Những lời nhắn đã gửi</h3>
          <ul className="mt-4 flex flex-col gap-4">
            {messages.map((m) => (
              <li key={m.mission.id} className="rounded-xl bg-game-ivory p-5">
                <p className="text-xs text-muted">Day {formatDay(m.mission.day)} · {m.mission.title}</p>
                <p className="mt-2 font-display text-lg leading-snug whitespace-pre-line italic">“{m.text}”</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <blockquote className="mx-auto mt-16 max-w-2xl text-center font-display text-display-sm leading-snug text-balance italic">
        {CLOSING}
      </blockquote>

      <div className="mx-auto mt-12 max-w-md">
        <h3 className="mb-4 text-center font-display text-display-sm">Our Little Journey</h3>
        <PostcardExport
          data={{
            completed: done.length,
            checkins: checkins.length,
            topMoods: moods.slice(0, 3).map(([id]) => id),
            checkinList: checkins,
            closing: CLOSING,
          }}
        />
      </div>

      <footer className="mt-16 text-center text-xs text-muted">
        <p className="font-display text-lg text-foreground">A Little Game for Two</p>
        <p>Little Postcard · Christmas Eve 2026</p>
      </footer>
    </section>
  );
}
