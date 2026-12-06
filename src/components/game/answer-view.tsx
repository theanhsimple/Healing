import { ExternalLink, Music } from "lucide-react";
import type { Mission } from "@/lib/game/missions";
import type { ResponseContent } from "@/lib/game/local-store";

/** Read-only rendering of one answer (mine, the other player's, or in the recap). */
export function AnswerView({
  mission,
  content,
  compact = false,
}: {
  mission: Mission;
  content: ResponseContent;
  compact?: boolean;
}) {
  const choices = (content.choices ?? [])
    .map((id) => mission.choices?.find((c) => c.id === id))
    .filter((c) => c !== undefined);
  const musicHref = safeHref(content.music?.url);

  return (
    <div className="flex flex-col gap-3">
      {choices.length || content.color ? (
        <ul className="flex flex-wrap gap-2">
          {choices.map((c) => (
            <li key={c.id} className="inline-flex items-center gap-2 rounded-full bg-game-ivory px-3 py-1.5 text-sm">
              {c.color ? <span aria-hidden className="size-4 rounded-full ring-1 ring-black/5" style={{ background: c.color }} /> : null}
              {c.label}
            </li>
          ))}
          {content.color ? (
            <li className="inline-flex items-center gap-2 rounded-full bg-game-ivory px-3 py-1.5 text-sm">
              <span aria-hidden className="size-4 rounded-full ring-1 ring-black/5" style={{ background: content.color }} />
              Màu riêng {content.color}
            </li>
          ) : null}
        </ul>
      ) : null}

      {content.emoji?.length ? (
        <p className="text-2xl tracking-[0.2em]" aria-label={`Biểu tượng: ${content.emoji.join(" ")}`}>
          {content.emoji.join("")}
        </p>
      ) : null}

      {content.text ? (
        <p className={compact ? "line-clamp-4 text-sm leading-relaxed whitespace-pre-line" : "text-[0.9375rem] leading-relaxed whitespace-pre-line"}>
          {content.text}
        </p>
      ) : null}

      {content.music ? (
        <div className="flex items-center gap-3 rounded-lg bg-game-ivory px-3 py-2.5 text-sm">
          <Music aria-hidden className="size-4 shrink-0 text-muted" strokeWidth={1.5} />
          <span className="min-w-0 flex-1 truncate">{content.music.title ?? "Một bài hát"}</span>
          {musicHref ? (
            <a
              href={musicHref}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex min-h-9 items-center gap-1 text-xs text-muted underline-offset-4 hover:text-foreground hover:underline"
            >
              Mở <ExternalLink aria-hidden className="size-3" />
            </a>
          ) : null}
        </div>
      ) : null}

    </div>
  );
}

function safeHref(url?: string) {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}
