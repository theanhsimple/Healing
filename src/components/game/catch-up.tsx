"use client";

import { ArrowRight } from "lucide-react";
import { formatDay, getMission } from "@/lib/game/missions";
import { shortDate } from "@/lib/game/schedule";
import { useJourney } from "./journey-context";

/** The days she missed, as a short list. Tapping one opens it in the card above. */
export function CatchUpPanel() {
  const { snapshot, selectedId, select } = useJourney();
  const ids = snapshot.catchUp.filter((id) => id !== selectedId);
  if (ids.length === 0) return null;

  const dates = Object.fromEntries(snapshot.missions.map((m) => [m.id, m.date]));

  return (
    <section aria-labelledby="catchup-title" className="rounded-2xl border border-game-warm/50 bg-game-peach/40 p-5 md:p-6">
      <h2 id="catchup-title" className="font-display text-xl">
        {ids.length} ngày em chưa làm
      </h2>
      <p className="mt-1 text-sm text-muted">Không cần vội. Chạm vào một ngày để làm bù.</p>
      <ul className="mt-3 flex flex-col divide-y divide-game-warm/30">
        {ids.map((id) => {
          const m = getMission(id);
          if (!m) return null;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => select(id)}
                className="group flex min-h-12 w-full items-center gap-3 py-2 text-left text-sm"
              >
                <span className="w-16 shrink-0 text-xs text-muted tabular-nums">Ngày {formatDay(m.day)}</span>
                <span className="min-w-0 flex-1 truncate">{m.title}</span>
                <span className="text-xs text-muted">{shortDate(dates[id])}</span>
                <ArrowRight aria-hidden className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
