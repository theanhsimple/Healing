"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Dialog } from "radix-ui";
import { ArrowLeft, Download, LoaderCircle, MailOpen, Send, X } from "lucide-react";
import { Container } from "@/components/ui/container";
import { asset } from "@/lib/asset";
import { formatMessageDate, vietnamDateKey } from "@/lib/daily-messages/date";
import type { PublicMessage } from "@/lib/daily-messages/library";
import { renderPostcardImage } from "./postcard-image";
import { CategoryIcon, PostcardStamp, Postmark, stampImage } from "./postcard-stamp";

// The date is read in the browser: the site is prerendered, so the
// server can't know "today".
const subscribe = () => () => {};
const getDateKey = () => vietnamDateKey();
const getServerDateKey = () => null;

// If one date ever holds more than one publishable record, show the most specific.
const PRIORITY: Record<PublicMessage["contentType"], number> = { special_day: 0, episode_message: 1, daily_message: 2 };

// Batch 01 closing lines are English, later batches Vietnamese: mark the
// English ones so screen readers switch voice.
const VIETNAMESE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;

const OPEN_DELAY_MS = 520;

/** Where a shared postcard leads, whichever copy of the site (or local preview) made it. */
const PUBLIC_HOME = "https://rabbittarot.io.vn/healing/";

function messageFor(messages: PublicMessage[], dateKey: string) {
  return messages.filter((m) => m.date === dateKey).sort((a, b) => PRIORITY[a.contentType] - PRIORITY[b.contentType])[0];
}

function readOpened(dateKey: string) {
  try {
    return window.localStorage.getItem("lp-letter-opened") === dateKey;
  } catch {
    return false;
  }
}
function storeOpened(dateKey: string) {
  try {
    window.localStorage.setItem("lp-letter-opened", dateKey);
  } catch {
    // private mode or storage blocked: the envelope simply looks sealed again next visit
  }
}

/**
 * "Thông điệp hôm nay" as a sealed envelope. Opening it (envelope or
 * button) lifts the flap and the day's letter opens in a dialog.
 * Content comes from public/daily-messages/<date>.json — approved records,
 * reader-facing fields only. No file for today → the section is hidden.
 */
export function DailyMessage() {
  const dateKey = useSyncExternalStore(subscribe, getDateKey, getServerDateKey);
  const [loaded, setLoaded] = useState<{ date: string; message: PublicMessage | null }>();
  const [opening, setOpening] = useState(false);
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  // The letter as a picture to save or send: made on request, previewed, then shared.
  const [card, setCard] = useState<{ url: string; file: File; canShare: boolean; saveToPhotos: boolean } | null>(null);
  const [making, setMaking] = useState(false);
  const [failed, setFailed] = useState(false);
  const sendButton = useRef<HTMLButtonElement>(null);
  const refocusSend = useRef(false);
  // Bumped when the dialog closes, so an image still being drawn is dropped instead of reopening as a stale preview.
  const cardRequest = useRef(0);
  const cardUrl = useRef<string | null>(null);
  const message = loaded && loaded.date === dateKey ? loaded.message : undefined;

  useEffect(() => {
    if (!dateKey) return;
    let cancelled = false;
    fetch(asset(`/daily-messages/${dateKey}.json`))
      .then((r) => (r.ok ? (r.json() as Promise<PublicMessage[]>) : []))
      .catch(() => [] as PublicMessage[])
      .then((list) => {
        if (cancelled) return;
        setLoaded({ date: dateKey, message: messageFor(list, dateKey) ?? null });
        setOpened(readOpened(dateKey));
      });
    return () => {
      cancelled = true;
    };
  }, [dateKey]);

  // Back from the preview: return focus to the button that opened it (after the dialog's own focus handling).
  useEffect(() => {
    if (!card && refocusSend.current) {
      refocusSend.current = false;
      sendButton.current?.focus();
    }
  }, [card]);

  // Leaving the page with a preview open: release the image.
  useEffect(() => () => {
    if (cardUrl.current) URL.revokeObjectURL(cardUrl.current);
  }, []);

  if (message === null) return null;

  function openLetter() {
    if (!message || !dateKey || opening) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOpening(true);
    setTimeout(
      () => {
        setOpen(true);
        setOpened(true);
        storeOpened(dateKey);
      },
      reduce ? 0 : OPEN_DELAY_MS,
    );
  }

  async function makeCard() {
    if (!message || making) return;
    const request = ++cardRequest.current;
    setMaking(true);
    setFailed(false);
    try {
      // The QR code and the printed link always point at the public site, at the letter.
      const link = `${PUBLIC_HOME}#daily-message`;
      const blob = await renderPostcardImage({ message, stampSrc: stampImage(message.category), link });
      const file = new File([blob], `little-postcard-${message.date}.png`, { type: "image/png" });
      if (request !== cardRequest.current) return;
      const url = URL.createObjectURL(blob);
      cardUrl.current = url;
      const canShare = Boolean(navigator.canShare?.({ files: [file] }));
      // iPhone/iPad save a downloaded file to the Files app, not Photos: there the share sheet's "Lưu hình ảnh" does it.
      const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
      setCard({ url, file, canShare, saveToPhotos: canShare && apple });
    } catch {
      if (request === cardRequest.current) setFailed(true);
    } finally {
      if (request === cardRequest.current) setMaking(false);
    }
  }

  function closeCard({ refocus }: { refocus: boolean }) {
    if (card) URL.revokeObjectURL(card.url);
    cardUrl.current = null;
    setCard(null);
    refocusSend.current = refocus;
  }


  function downloadCard() {
    if (!card) return;
    const a = document.createElement("a");
    a.href = card.url;
    a.download = card.file.name;
    document.body.append(a);
    a.click();
    a.remove();
  }

  async function sendCard() {
    if (!card) return;
    try {
      await navigator.share({ files: [card.file], title: "Một tấm bưu thiếp từ Little Postcard" });
    } catch (error) {
      // dismissed share sheet: nothing to do; anything else: hand over the file instead
      if ((error as DOMException)?.name !== "AbortError") downloadCard();
    }
  }

  function saveCard() {
    if (card?.saveToPhotos) void sendCard();
    else downloadCard();
  }

  const [year, month, day] = (dateKey ?? "----").split("-");
  const ready = Boolean(message);

  return (
    <section aria-labelledby="daily-message" className="overflow-hidden border-b border-border bg-surface-secondary/60">
      <Container className="flex flex-col items-center py-14 text-center md:py-20">
        <h2 id="daily-message" className="eyebrow text-accent">
          Thông điệp hôm nay
        </h2>
        <p className="mt-2 min-h-5 text-xs text-muted">{dateKey ? formatMessageDate(dateKey) : " "}</p>

        {/* The envelope: one big button */}
        <button
          type="button"
          onClick={openLetter}
          disabled={!ready}
          aria-label={opened ? "Mở lại lá thư hôm nay" : "Mở lá thư hôm nay"}
          data-state={opening ? "opening" : "sealed"}
          className="envelope group mt-9 w-full max-w-[26rem] cursor-pointer disabled:cursor-default"
        >
          <span className="envelope-body">
            <span aria-hidden className="envelope-letter" />
            <span aria-hidden className="envelope-folds" />
            <span aria-hidden className="envelope-flap" />
            {message ? (
              <span aria-hidden className="absolute top-3 right-3 z-[5] origin-top-right scale-[0.72] rotate-[4deg] sm:top-4 sm:right-4 sm:scale-[0.8]">
                <PostcardStamp category={message.category} number={day} />
              </span>
            ) : null}
            <span aria-hidden className="envelope-seal">
              {message ? <CategoryIcon category={message.category} className="size-5" /> : null}
            </span>
            <span aria-hidden className="absolute right-4 bottom-3 left-3 z-[5] flex items-end justify-between">
              {dateKey ? <Postmark day={day} month={month} year={year} className="w-24 opacity-55 -rotate-[7deg]" /> : <span />}
              <span className="font-display text-lg italic text-muted">Gửi bạn</span>
            </span>
          </span>
        </button>

        <button
          type="button"
          onClick={openLetter}
          disabled={!ready}
          className="mt-8 inline-flex min-h-12 items-center gap-2.5 rounded-sm bg-foreground px-6 text-sm font-medium text-background transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-foreground/90 disabled:opacity-40"
        >
          <MailOpen aria-hidden className="size-4" strokeWidth={1.75} />
          {opened ? "Đọc lại thông điệp" : "Đón nhận thông điệp"}
        </button>
        <p className="mt-3 text-xs text-muted">
          {opened ? "Bạn đã mở lá thư hôm nay." : "Mỗi ngày một lá thư nhỏ, chỉ dành cho hôm nay."}
        </p>

        <Dialog.Root
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) {
              setOpening(false);
              closeCard({ refocus: false });
              cardRequest.current += 1;
              setMaking(false);
              setFailed(false);
            }
          }}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-media/45 backdrop-blur-[2px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
            <Dialog.Content
              aria-describedby={undefined}
              className="letter-dialog postcard fixed top-1/2 left-1/2 z-50 max-h-[88dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto p-6 pt-12 text-left outline-none sm:p-10 sm:pt-10"
            >
              {message && card ? (
                <div>
                  <p className="eyebrow text-accent">Gửi lá thư này cho ai đó</p>
                  <Dialog.Title className="mt-3 font-display text-display-sm font-medium italic text-accent">
                    Tấm bưu thiếp của bạn
                  </Dialog.Title>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a blob: URL made in the browser */}
                  <img
                    src={card.url}
                    alt={`Tấm bưu thiếp “${message.title}”, kèm mã QR mở Little Postcard`}
                    className="mx-auto mt-6 max-h-[52dvh] w-auto rounded-sm border border-border shadow-sm"
                  />
                  <p className="mt-4 text-xs leading-relaxed text-muted">
                    Người nhận chỉ cần quét mã QR dưới tấm bưu thiếp để mở Little Postcard.{" "}
                    {card.saveToPhotos
                      ? "Bấm “Lưu ảnh” rồi chọn “Lưu hình ảnh” để cất vào ứng dụng Ảnh, hoặc nhấn giữ ảnh để lưu."
                      : "Trên điện thoại, bạn cũng có thể nhấn giữ ảnh để lưu."}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-accent/30 pt-5">
                    <button
                      type="button"
                      onClick={() => closeCard({ refocus: true })}
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm px-3 text-sm text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
                    >
                      <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} />
                      Quay lại lá thư
                    </button>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={saveCard}
                        autoFocus={!card.canShare}
                        className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-border px-4 text-sm text-foreground transition-colors hover:bg-surface-secondary"
                      >
                        <Download aria-hidden className="size-4" strokeWidth={1.5} />
                        Lưu ảnh
                      </button>
                      {card.canShare ? (
                        <button
                          type="button"
                          onClick={sendCard}
                          autoFocus
                          className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-foreground px-4 text-sm font-medium text-background transition-colors hover:bg-foreground/90"
                        >
                          <Send aria-hidden className="size-4" strokeWidth={1.5} />
                          Gửi ngay
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              ) : message ? (
                <article data-message-id={message.id}>
                  <div aria-hidden className="pointer-events-none float-right -mt-6 -mr-2 ml-4 sm:-mt-4 sm:-mr-4">
                    <PostcardStamp category={message.category} number={day} size="lg" className="rotate-[3deg] max-sm:scale-[0.8] max-sm:origin-top-right" />
                  </div>
                  <p className="eyebrow text-accent">{formatMessageDate(message.date)}</p>
                  <Dialog.Title className="mt-3 font-display text-display-sm font-medium italic text-accent">
                    {message.title}
                  </Dialog.Title>
                  <p className="mt-5 font-display text-[1.25rem] leading-[1.7] text-pretty text-foreground md:text-[1.375rem]">
                    {message.message}
                  </p>
                  {message.closingLine ? (
                    <p
                      lang={VIETNAMESE.test(message.closingLine) ? undefined : "en"}
                      data-closing
                      className="mt-5 font-display text-lg italic text-muted"
                    >
                      {message.closingLine}
                    </p>
                  ) : null}
                  <p className="mt-7 font-display text-base italic text-muted">— Little Postcard</p>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-accent/30 pt-5">
                    <button
                      ref={sendButton}
                      type="button"
                      onClick={makeCard}
                      aria-disabled={making}
                      className="inline-flex min-h-11 items-center gap-2 rounded-sm px-3 text-sm text-muted transition-colors hover:bg-surface-secondary hover:text-foreground aria-disabled:cursor-wait"
                    >
                      {making ? (
                        <>
                          <LoaderCircle aria-hidden className="size-4 animate-spin motion-reduce:animate-none" strokeWidth={1.5} />
                          Đang tạo tấm bưu thiếp…
                        </>
                      ) : (
                        <>
                          <Send aria-hidden className="size-4" strokeWidth={1.5} />
                          Gửi lá thư này cho ai đó
                        </>
                      )}
                    </button>
                    <Dialog.Close className="inline-flex min-h-11 items-center rounded-sm border border-border px-4 text-sm text-foreground transition-colors hover:bg-surface-secondary">
                      Cất lá thư
                    </Dialog.Close>
                  </div>
                  <p role="status" className={failed ? "mt-3 text-xs text-muted" : "sr-only"}>
                    {failed ? "Chưa tạo được ảnh tấm bưu thiếp. Bạn thử lại nhé." : ""}
                  </p>
                </article>
              ) : null}
              <Dialog.Close
                aria-label="Đóng"
                className="absolute top-2 left-2 inline-flex size-11 items-center justify-center rounded-sm text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
              >
                <X aria-hidden className="size-4" />
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </Container>
    </section>
  );
}
