"use client";

import { useState } from "react";
import { Check, ListChecks, Music, Smile, Type, type LucideIcon } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { Mission, ResponseMode } from "@/lib/game/missions";
import type { ResponseContent } from "@/lib/game/local-store";
import { LIMITS } from "@/lib/game/validation";
import { useAction, useJourney } from "./journey-context";

/** Kept simple: answers stay on this device, so no photo or voice uploads. */
export type SimpleMode = Exclude<ResponseMode, "voice" | "image">;

export const MODE_META: Record<SimpleMode, { label: string; icon: LucideIcon }> = {
  text: { label: "Viết", icon: Type },
  music: { label: "Âm nhạc", icon: Music },
  emoji: { label: "Emoji", icon: Smile },
  choice: { label: "Lựa chọn", icon: ListChecks },
};

export const EMOJI_SET = ["😊", "🥰", "😌", "🌿", "☕️", "✨", "🌙", "🌧️", "💛", "🙏", "🫶", "😴", "😢", "😅", "🤍", "🎵", "🌸", "🔥"];

export function modesFor(mission: Mission): SimpleMode[] {
  const all: SimpleMode[] = ["text", "music", "emoji"];
  if (mission.choices) all.push("choice");
  const suggested = mission.suggested.filter((m): m is SimpleMode => m !== "voice" && m !== "image");
  return [...suggested, ...all.filter((m) => !suggested.includes(m))];
}

interface Draft {
  text: string;
  emoji: string[];
  choices: string[];
  color: string;
  musicTitle: string;
  musicUrl: string;
}

function draftFrom(content: ResponseContent | undefined): Draft {
  return {
    text: content?.text ?? "",
    emoji: content?.emoji ?? [],
    choices: content?.choices ?? [],
    color: content?.color ?? "",
    musicTitle: content?.music?.title ?? "",
    musicUrl: content?.music?.url ?? "",
  };
}

const toInput = (d: Draft) => ({
  text: d.text,
  emoji: d.emoji,
  choices: d.choices,
  color: d.color,
  musicTitle: d.musicTitle,
  musicUrl: d.musicUrl,
});

export function ResponseComposer({
  mission,
  content,
  completed,
  onCompleted,
  onLater,
  onCancelEdit,
}: {
  mission: Mission;
  content?: ResponseContent;
  completed: boolean;
  onCompleted: () => void;
  onLater: () => void;
  onCancelEdit?: () => void;
}) {
  const modes = modesFor(mission);
  const [mode, setMode] = useState<SimpleMode>(modes[0]);
  const [draft, setDraft] = useState<Draft>(() => draftFrom(content));
  const [confirmSkip, setConfirmSkip] = useState(false);
  const save = useAction();
  const { actions } = useJourney();

  const update = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
  };

  const filled: Record<SimpleMode, boolean> = {
    text: !!draft.text.trim(),
    music: !!(draft.musicTitle.trim() || draft.musicUrl.trim()),
    emoji: draft.emoji.length > 0,
    choice: draft.choices.length > 0 || !!draft.color,
  };

  const busy = save.pending;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">Em muốn trả lời bằng:</p>
      <div role="tablist" aria-label="Cách trả lời" className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {modes.map((m) => {
          const meta = MODE_META[m];
          const Icon = meta.icon;
          return (
            <button
              key={m}
              type="button"
              role="tab"
              id={`tab-${mission.id}-${m}`}
              aria-selected={mode === m}
              aria-controls={`panel-${mission.id}`}
              onClick={() => setMode(m)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-300",
                mode === m
                  ? "border-foreground bg-foreground text-surface"
                  : "border-border bg-surface text-foreground hover:border-foreground/40",
              )}
            >
              <Icon aria-hidden className="size-4" strokeWidth={1.5} />
              {meta.label}
              {filled[m] ? <Check aria-label="đã có" className="size-3.5" /> : null}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`panel-${mission.id}`} aria-labelledby={`tab-${mission.id}-${mode}`} className="min-h-28">
        {mode === "text" ? (
          <label className="flex flex-col gap-2">
            <span className="sr-only">Câu trả lời của em</span>
            <textarea
              value={draft.text}
              onChange={(e) => update({ text: e.target.value })}
              maxLength={LIMITS.text}
              rows={4}
              className="w-full resize-y rounded-xl border border-border bg-surface px-4 py-3 text-base leading-relaxed outline-none transition-colors focus:border-foreground/50"
              placeholder="Viết vài dòng, ngắn thôi cũng được…"
            />
            {draft.text.length > LIMITS.text * 0.8 ? (
              <span className="self-end text-xs text-muted tabular-nums">
                {draft.text.length}/{LIMITS.text}
              </span>
            ) : null}
          </label>
        ) : null}

        {mode === "music" ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-muted">Tên bài hát</span>
              <input
                value={draft.musicTitle}
                onChange={(e) => update({ musicTitle: e.target.value })}
                maxLength={LIMITS.musicTitle}
                className="h-11 rounded-xl border border-border bg-surface px-4 text-base outline-none focus:border-foreground/50"
                placeholder="Bài hát – Ca sĩ"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm text-muted">Đường dẫn (không bắt buộc)</span>
              <input
                value={draft.musicUrl}
                onChange={(e) => update({ musicUrl: e.target.value })}
                maxLength={LIMITS.url}
                inputMode="url"
                type="url"
                className="h-11 rounded-xl border border-border bg-surface px-4 text-base outline-none focus:border-foreground/50"
                placeholder="https://"
              />
            </label>
          </div>
        ) : null}

        {mode === "emoji" ? (
          <EmojiPicker value={draft.emoji} onChange={(emoji) => update({ emoji })} />
        ) : null}

        {mode === "choice" && mission.choices ? (
          <ChoicePicker
            mission={mission}
            value={draft.choices}
            color={draft.color}
            onChange={(choices, color) => update({ choices, color })}
          />
        ) : null}
      </div>

      <p aria-live="polite" className="text-sm empty:hidden">
        {save.error ? <span className="text-destructive">{save.error}</span> : null}
      </p>

      <div className="flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center">
        <Button
          type="button"
          size="lg"
          disabled={busy}
          onClick={() =>
            save.run(() => actions.save(mission.id, toInput(draft), "complete"), () => onCompleted())
          }
        >
          {completed ? "Lưu thay đổi" : "Gửi câu trả lời"}
        </Button>
        {onCancelEdit ? (
          <Button type="button" size="lg" variant="ghost" disabled={busy} onClick={onCancelEdit}>
            Huỷ
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            variant="ghost"
            disabled={busy}
            onClick={() => {
              // Keep what she has written so far, then move on.
              if (Object.values(filled).some(Boolean)) {
                save.run(() => actions.save(mission.id, toInput(draft), "save"), onLater);
              } else onLater();
            }}
          >
            Để sau
          </Button>
        )}
      </div>
      {!completed ? (
        confirmSkip ? (
          <p className="flex flex-wrap items-center gap-2 text-sm">
            Bỏ qua câu này?
            <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => save.run(() => actions.skip(mission.id))}>
              Bỏ qua
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmSkip(false)}>
              Không
            </Button>
          </p>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmSkip(true)}
            className="-mt-2 min-h-11 self-start text-xs text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            Em không muốn trả lời câu này
          </button>
        )
      ) : null}
    </div>
  );
}

export function EmojiPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted">Chọn tối đa {LIMITS.emoji} biểu tượng.</p>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Biểu tượng cảm xúc">
        {EMOJI_SET.map((e) => {
          const on = value.includes(e);
          return (
            <button
              key={e}
              type="button"
              aria-pressed={on}
              onClick={() =>
                onChange(on ? value.filter((v) => v !== e) : value.length < LIMITS.emoji ? [...value, e] : value)
              }
              className={cn(
                "flex size-11 items-center justify-center rounded-xl text-xl transition-[background-color,transform] duration-200",
                on ? "scale-105 bg-game-peach ring-1 ring-game-warm" : "bg-surface hover:bg-game-ivory",
              )}
            >
              {e}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ChoicePicker({
  mission,
  value,
  color,
  onChange,
}: {
  mission: Mission;
  value: string[];
  color: string;
  onChange: (choices: string[], color: string) => void;
}) {
  const max = mission.maxChoices ?? 1;
  const single = max === 1;
  const toggle = (id: string) => {
    if (single) return onChange(value[0] === id ? [] : [id], "");
    onChange(value.includes(id) ? value.filter((v) => v !== id) : value.length < max ? [...value, id] : value, color);
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">{single ? "Chọn một." : "Chọn một hoặc nhiều."}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Lựa chọn">
        {mission.choices!.map((c) => {
          const on = value.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(c.id)}
              className={cn(
                "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm transition-colors duration-300",
                on ? "border-foreground bg-game-ivory" : "border-border bg-surface hover:border-foreground/40",
              )}
            >
              {c.color ? <span aria-hidden className="size-5 rounded-full ring-1 ring-black/5" style={{ background: c.color }} /> : null}
              {c.label}
              {on ? <Check aria-hidden className="size-3.5" /> : null}
            </button>
          );
        })}
      </div>
      {mission.allowCustomColor ? (
        <label className="flex w-fit items-center gap-3 text-sm text-muted">
          Hoặc một màu khác:
          <input
            type="color"
            value={color || "#DDAE91"}
            onChange={(e) => onChange([], e.target.value)}
            className="h-11 w-14 cursor-pointer rounded-lg border border-border bg-surface p-1"
          />
          {color ? <span className="text-foreground">{color.toUpperCase()}</span> : null}
        </label>
      ) : null}
    </div>
  );
}
