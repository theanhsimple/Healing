"use client";

import { useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { ENERGY_SCORES, MAX_MOOD_LABELS, MOOD_LABELS, MOOD_SCORES, moodLabel, moodScoreLabel, energyScoreLabel } from "@/lib/game/emotions";
import { formatDateTime } from "@/lib/game/labels";
import { LIMITS } from "@/lib/game/validation";
import type { CheckinEntry } from "@/lib/game/local-store";
import { useAction, useJourney } from "./journey-context";

/** "How are you feeling today?" — independent per player, editable, never inferred. */
export function EmotionCheckin({ missionId, existing }: { missionId: string; existing?: CheckinEntry }) {
  const [editing, setEditing] = useState(!existing);
  const [labels, setLabels] = useState<string[]>(existing?.moodLabels ?? []);
  const [mood, setMood] = useState<number | null>(existing?.moodScore ?? null);
  const [energy, setEnergy] = useState<number | null>(existing?.energyScore ?? null);
  const [note, setNote] = useState(existing?.note ?? "");
  const action = useAction();
  const { actions } = useJourney();

  const toggle = (id: string) =>
    setLabels((l) => (l.includes(id) ? l.filter((x) => x !== id) : l.length < MAX_MOOD_LABELS ? [...l, id] : l));

  return (
    <section aria-labelledby={`checkin-${missionId}`} className="rounded-2xl bg-game-ivory p-5 md:p-6">
      <h3 id={`checkin-${missionId}`} className="font-display text-display-sm font-medium">
        {existing ? "Cảm xúc của em" : "Bây giờ em thấy thế nào?"}
      </h3>
      {!existing ? <p className="mt-1 text-sm text-muted">Chọn nhanh 3 mục dưới đây là xong.</p> : null}

      {!editing && existing ? (
        <div className="mt-4 flex flex-col gap-3">
          <p className="flex flex-wrap gap-2">
            {existing.moodLabels.map((l) => (
              <span key={l} className="rounded-full bg-surface px-3 py-1.5 text-sm">{moodLabel(l)}</span>
            ))}
          </p>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-xs text-muted">Tâm trạng</dt>
              <dd>{existing.moodScore} · {moodScoreLabel(existing.moodScore)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Năng lượng</dt>
              <dd>{existing.energyScore} · {energyScoreLabel(existing.energyScore)}</dd>
            </div>
          </dl>
          {existing.note ? <p className="text-sm italic text-muted">“{existing.note}”</p> : null}
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-muted">Ghi lúc {formatDateTime(existing.recordedAt)}</p>
            <Button type="button" variant="outline" size="sm" onClick={() => setEditing(true)}>
              Chỉnh sửa
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="mt-4 flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            action.run(
              () => actions.checkin(missionId, { moodLabels: labels, moodScore: mood, energyScore: energy, note }),
              () => setEditing(false),
            );
          }}
        >
          <fieldset>
            <legend className="text-sm font-medium">1. Em đang thấy… <span className="font-normal text-muted">(chọn tối đa {MAX_MOOD_LABELS})</span></legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {MOOD_LABELS.map((m) => {
                const on = labels.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(m.id)}
                    disabled={!on && labels.length >= MAX_MOOD_LABELS}
                    className={cn(
                      "min-h-11 rounded-full border px-4 text-sm transition-colors duration-300 disabled:opacity-40",
                      on ? "border-foreground bg-surface" : "border-transparent bg-surface/70 hover:border-foreground/30",
                    )}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <ScaleField legend="2. Tâm trạng" options={MOOD_SCORES} value={mood} onChange={setMood} name={`mood-${missionId}`} />
          <ScaleField legend="3. Năng lượng" options={ENERGY_SCORES} value={energy} onChange={setEnergy} name={`energy-${missionId}`} />

          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">
              Muốn nói thêm gì không? <span className="font-normal text-muted">(không bắt buộc)</span>
            </span>
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={LIMITS.note}
              className="h-11 rounded-xl border border-border bg-surface px-4 text-base outline-none focus:border-foreground/50"
            />
          </label>

          <p aria-live="polite" className="min-h-5 text-sm text-destructive">{action.error}</p>

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={action.pending || !labels.length || !mood || !energy}>
              {existing ? "Lưu thay đổi" : "Lưu cảm xúc"}
            </Button>
            {existing ? (
              <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                Huỷ
              </Button>
            ) : null}
          </div>
        </form>
      )}
    </section>
  );
}

function ScaleField({
  legend,
  options,
  value,
  onChange,
  name,
}: {
  legend: string;
  options: readonly { value: number; label: string }[];
  value: number | null;
  onChange: (v: number) => void;
  name: string;
}) {
  const current = options.find((o) => o.value === value);
  return (
    <fieldset>
      <legend className="text-sm font-medium">
        {legend} <span className="font-normal text-muted">{current ? `· ${current.label}` : "(1 thấp → 5 cao)"}</span>
      </legend>
      <div className="mt-3 grid grid-cols-5 gap-1.5">
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              "flex min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border px-1 text-center transition-colors duration-300 has-focus-visible:outline-2 has-focus-visible:outline-accent",
              value === o.value ? "border-foreground bg-surface" : "border-transparent bg-surface/70 hover:border-foreground/30",
            )}
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
              className="sr-only"
            />
            <span className="font-display text-xl leading-none">{o.value}</span>
            <span className="hidden text-[0.6875rem] leading-tight text-muted sm:block">{o.label}</span>
          </label>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-[0.6875rem] text-muted sm:hidden">
        <span>{options[0].label}</span>
        <span>{options[options.length - 1].label}</span>
      </div>
    </fieldset>
  );
}
