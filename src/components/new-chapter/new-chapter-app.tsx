"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { cn } from "cn";
import { VideoPlayer, type VideoPlayerHandle } from "@/components/player/video-player";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { asset } from "@/lib/asset";
import { fetchGate, readPreviewCode, RELEASE_AT, type Gate } from "@/lib/new-chapter/gate";

type Phase = "sealed" | "opening" | "film" | "ended";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Special Episode: A New Chapter 2027.
 * A sealed envelope and a quiet countdown until 00:00 on 1 January 2027
 * (Vietnam time); then the envelope opens onto the film, and a closing note.
 */
export function NewChapterApp() {
  const [gate, setGate] = useState<Gate | null>(null);
  const [failed, setFailed] = useState(false);
  const [phase, setPhase] = useState<Phase>("sealed");
  const [now, setNow] = useState<number | null>(null);
  /** Owner preview: look at the page the way a visitor sees it before the release. */
  const [asVisitor, setAsVisitor] = useState(false);
  const player = useRef<VideoPlayerHandle>(null);
  const stage = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      setGate(await fetchGate(readPreviewCode()));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    const tick = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(tick);
    };
  }, [load]);

  const releaseAt = gate?.releaseAt ?? RELEASE_AT;
  const remaining = now === null ? null : Math.max(0, releaseAt - (now + (gate?.clockOffset ?? 0)));
  const canWatch = Boolean(gate?.videoUrl) && !asVisitor;

  // The moment the countdown ends, ask the server again: it hands over the film.
  useEffect(() => {
    if (remaining !== 0 || !gate || gate.videoUrl) return;
    const again = window.setTimeout(() => void load(), 1500);
    return () => window.clearTimeout(again);
  }, [remaining, gate, load]);

  function open() {
    if (!canWatch || phase !== "sealed") return;
    // Start inside this tap so phones allow sound; the envelope opens over the first second.
    player.current?.play();
    setPhase("opening");
    window.setTimeout(() => {
      setPhase("film");
      stage.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 900);
  }

  function replay() {
    player.current?.play();
    setPhase("film");
  }

  const days = remaining === null ? 0 : Math.floor(remaining / 86_400_000);
  const hours = remaining === null ? 0 : Math.floor(remaining / 3_600_000) % 24;
  const minutes = remaining === null ? 0 : Math.floor(remaining / 60_000) % 60;
  const seconds = remaining === null ? 0 : Math.floor(remaining / 1000) % 60;
  const showFilm = phase === "film";
  const sealed = phase === "sealed" || phase === "opening";

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
      {gate?.preview && !gate.released ? (
        <p role="status" className="mb-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-sm bg-game-peach px-4 py-2.5 text-xs text-foreground">
          {asVisitor ? "Đây là điều người xem thấy trước giờ mở." : "Chế độ xem trước: chỉ mình bạn mở được trước giờ phát hành."}
          <button type="button" onClick={() => setAsVisitor((v) => !v)} className="underline underline-offset-4">
            {asVisitor ? "Quay lại xem trước" : "Xem như người khác thấy"}
          </button>
        </p>
      ) : null}

      {/* ——— the envelope ——— */}
      {sealed ? (
        <div className={cn("flex w-full flex-col items-center", phase === "opening" && "pointer-events-none")}>
          <p className="eyebrow text-accent">Special Episode · A New Chapter 2027</p>
          <h1 className="mt-4 font-display text-display-lg font-medium text-balance md:text-display-xl">
            Gửi em bé, một điều nhỏ trước thềm năm mới.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-pretty text-muted">
            Một lời chúc nhỏ dành cho em, trước khi hai đứa bước sang một năm mới.
          </p>

          <button
            type="button"
            onClick={open}
            disabled={!canWatch}
            aria-label="Mở điều bất ngờ"
            data-state={phase === "opening" ? "opening" : "sealed"}
            className="envelope group mt-10 w-full max-w-[26rem] cursor-pointer disabled:cursor-default"
          >
            <span className="envelope-body">
              <span aria-hidden className="envelope-letter" />
              <span aria-hidden className="envelope-folds" />
              <span aria-hidden className="envelope-flap" />
              <span aria-hidden className="envelope-seal">
                <Heart className="size-5 fill-current" strokeWidth={1.5} />
              </span>
              <span aria-hidden className="absolute right-4 bottom-3 z-[5] font-display text-lg italic text-muted">Gửi em bé</span>
            </span>
          </button>

          {failed && !gate ? (
            <ErrorState className="mt-8" title="Chưa mở được phong thư." description="Kết nối đang chập chờn. Bạn thử lại sau một chút nhé.">
              <Button variant="outline" onClick={() => void load()}>
                Thử lại
              </Button>
            </ErrorState>
          ) : canWatch ? (
            <>
              <Button size="lg" onClick={open} className="mt-8">
                Mở điều bất ngờ <span aria-hidden>♡</span>
              </Button>
              <p className="mt-3 text-xs text-muted">Bật âm thanh lên nhé, có một câu chuyện đang chờ em.</p>
            </>
          ) : gate && remaining !== null ? (
            <>
              <dl
                role="timer"
                aria-label="Thời gian còn lại trước giờ mở"
                className="mt-8 grid w-full max-w-md grid-cols-4 gap-2 border-y border-border py-5 text-center [font-variant-numeric:lining-nums_tabular-nums]"
              >
                {(
                  [
                    [days, "ngày"],
                    [hours, "giờ"],
                    [minutes, "phút"],
                    [seconds, "giây"],
                  ] as const
                ).map(([value, label]) => (
                  <div key={label}>
                    <dd className="font-display text-display-md">{pad(value)}</dd>
                    <dt className="text-xs text-muted">{label}</dt>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-muted">
                {remaining > 0 ? "Phong thư sẽ mở vào 00:00 ngày 01.01.2027, giờ Việt Nam." : "Đến giờ rồi, phong thư đang mở…"}
              </p>
            </>
          ) : (
            <p role="status" className="mt-8 flex items-center gap-2 text-sm text-muted">
              <LoaderCircle aria-hidden className="size-4 animate-spin" strokeWidth={1.5} />
              Đang chuẩn bị phong thư…
            </p>
          )}
        </div>
      ) : null}

      {/* ——— the film: mounted as soon as it may be watched, so the first tap can start it with sound ——— */}
      {gate?.videoUrl && !asVisitor ? (
        <div
          ref={stage}
          aria-hidden={!showFilm}
          inert={!showFilm}
          className={cn(
            "w-full max-w-[min(26rem,calc(82dvh*9/16))] scroll-mt-(--header-height) transition-opacity duration-700 ease-soft",
            showFilm ? "opacity-100" : "pointer-events-none absolute -z-10 h-px overflow-hidden opacity-0",
          )}
        >
          <VideoPlayer
            ref={player}
            src={gate.videoUrl}
            poster={asset("/images/new-chapter/poster.jpg")}
            title="A New Chapter 2027"
            durationSeconds={111}
            onEnded={() => setPhase("ended")}
            className="aspect-[9/16] rounded-sm"
          />
          <p className="mt-3 text-xs text-muted">A Little Story for Two · A New Chapter</p>
        </div>
      ) : null}

      {/* ——— the closing note ——— */}
      {phase === "ended" ? (
        <section aria-labelledby="closing-title" className="w-full rounded-3xl bg-surface px-5 py-12 md:px-12 md:py-16">
          <p className="eyebrow text-accent">A New Chapter · 2027</p>
          <h2 id="closing-title" className="mt-4 font-display text-display-lg font-medium text-balance">
            Happy New Year, Hiền.
          </h2>
          <p className="mt-6 font-display text-display-sm text-pretty [font-variant-numeric:lining-nums]">
            2026 was our beginning.
            <br />
            2027 is our next chapter.
          </p>
          <p className="mt-6 font-display text-xl italic text-accent">My Aim: To Cherish Hiền Always.</p>
          <Button size="lg" onClick={replay} className="mt-10">
            Xem lại câu chuyện <span aria-hidden>♡</span>
          </Button>
        </section>
      ) : null}
    </div>
  );
}
