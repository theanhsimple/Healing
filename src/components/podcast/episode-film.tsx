"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { LoaderCircle } from "lucide-react";
import { VideoPlayer } from "@/components/player/video-player";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { fetchGate, readPreviewCode, type Gate } from "@/lib/podcast/film-gate";

interface EpisodeFilmProps {
  title: string;
  /** The film's own 9:16 poster frame. */
  poster: string;
  durationSeconds: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * An episode told as a short vertical film. The film is kept in private
 * storage: this asks for a playable link and shows the player. If the film
 * has a release time that has not come yet, it shows a quiet countdown.
 */
export function EpisodeFilm({ title, poster, durationSeconds }: EpisodeFilmProps) {
  const [gate, setGate] = useState<Gate | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState<number | null>(null);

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

  const remaining = gate && now !== null ? Math.max(0, gate.releaseAt - (now + gate.clockOffset)) : null;

  // When a countdown ends, ask again: the server then hands over the film.
  useEffect(() => {
    if (remaining !== 0 || !gate || gate.videoUrl) return;
    const again = window.setTimeout(() => void load(), 1500);
    return () => window.clearTimeout(again);
  }, [remaining, gate, load]);

  if (gate?.videoUrl) {
    return (
      <div className="mx-auto w-full max-w-[min(100%,calc(82dvh*9/16))]">
        {gate.preview && !gate.released ? (
          <p role="status" className="mb-3 bg-surface-secondary px-3 py-2 text-xs text-muted">
            Chế độ xem trước: chỉ mình bạn mở được trước giờ phát hành.
          </p>
        ) : null}
        <VideoPlayer src={gate.videoUrl} poster={poster} title={title} durationSeconds={durationSeconds} className="aspect-[9/16]" />
      </div>
    );
  }

  const locked = gate && remaining !== null && !gate.videoUrl;
  return (
    <div className="mx-auto w-full max-w-[min(100%,calc(82dvh*9/16))]">
      <div className="relative aspect-[9/16] overflow-hidden bg-media">
        <Image src={poster} alt="" fill sizes="(min-width: 1024px) 38vw, 100vw" preload className="object-cover" />
        {failed && !gate ? (
          <div className="absolute inset-0 flex items-center justify-center bg-media/85">
            <ErrorState tone="inverse" title="Chưa tải được thước phim." description="Kết nối đang chập chờn. Bạn thử lại sau một chút nhé.">
              <Button variant="outline" onClick={() => void load()} className="mt-6 border-white/60 bg-transparent text-white hover:bg-white/10">
                Thử lại
              </Button>
            </ErrorState>
          </div>
        ) : !locked ? (
          <div role="status" className="absolute inset-0 flex items-center justify-center bg-media/20">
            <LoaderCircle aria-hidden className="size-10 animate-spin text-white/85" strokeWidth={1.25} />
            <span className="sr-only">Đang tải thước phim…</span>
          </div>
        ) : null}
      </div>
      {locked && remaining !== null ? (
        <>
          <dl
            role="timer"
            aria-label="Thời gian còn lại trước giờ mở"
            className="mt-4 grid grid-cols-4 gap-2 border-y border-border py-4 text-center [font-variant-numeric:lining-nums_tabular-nums]"
          >
            {(
              [
                [Math.floor(remaining / 86_400_000), "ngày"],
                [Math.floor(remaining / 3_600_000) % 24, "giờ"],
                [Math.floor(remaining / 60_000) % 60, "phút"],
                [Math.floor(remaining / 1000) % 60, "giây"],
              ] as const
            ).map(([value, label]) => (
              <div key={label}>
                <dd className="font-display text-display-sm">{pad(value)}</dd>
                <dt className="text-xs text-muted">{label}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted">Tập này sẽ mở khi đồng hồ về 0.</p>
        </>
      ) : null}
    </div>
  );
}
