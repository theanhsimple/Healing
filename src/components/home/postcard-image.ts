import { formatMessageDate } from "@/lib/daily-messages/date";
import type { PublicMessage } from "@/lib/daily-messages/library";

/**
 * Draws today's letter as a shareable postcard image (PNG, 1080 px wide):
 * the postcard itself, and under it a QR code that opens the site.
 * Always in the light paper palette, whatever theme the reader uses.
 */

const W = 1080;
const MARGIN = 56;
const PAD = 72;
const C = {
  background: "#f1ece2",
  paper: "#fdfbf6",
  border: "#eadfd6",
  stampTint: "#f3ebe4",
  ink: "#222521",
  muted: "#777a73",
  accent: "#a66f5b",
  stampInk: "#7a4a39",
};

interface Fonts {
  serif: string;
  sans: string;
}

function fontFamilies(): Fonts {
  const style = getComputedStyle(document.body);
  return {
    serif: style.getPropertyValue("--font-cormorant").trim() || '"Times New Roman", serif',
    sans: style.getPropertyValue("--font-inter").trim() || "system-ui, sans-serif",
  };
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/** Word-wraps `text`; `widthAt(lineIndex)` lets lines beside the stamp be narrower. */
function wrap(ctx: CanvasRenderingContext2D, text: string, widthAt: (line: number) => number) {
  const lines: string[] = [];
  for (const para of text.split(/\n+/)) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > widthAt(lines.length)) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

function setSpacing(ctx: CanvasRenderingContext2D, px: number) {
  // letterSpacing is newer than the rest of the canvas API; without it the text is simply tighter
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
}

function drawStamp(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  w: number,
  h: number,
  day: string,
  category: string,
  fonts: Fonts,
) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((3 * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = "rgba(70, 45, 30, 0.16)";
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = C.stampTint;
  ctx.fillRect(0, 0, w, h);
  ctx.shadowColor = "transparent";
  // perforations
  ctx.fillStyle = C.paper;
  const r = 5.5;
  const step = 17;
  for (let px = step / 2; px < w; px += step) {
    ctx.beginPath(); ctx.arc(px, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px, h, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let py = step / 2; py < h; py += step) {
    ctx.beginPath(); ctx.arc(0, py, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w, py, r, 0, Math.PI * 2); ctx.fill();
  }
  const inset = 13;
  const iw = w - inset * 2;
  const ih = h - inset * 2;
  if (img) {
    const scale = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
    const sw = iw / scale;
    const sh = ih / scale;
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, inset, inset, iw, ih);
  }
  // value, top right
  ctx.font = `500 30px ${fonts.serif}`;
  const dw = ctx.measureText(day).width + 14;
  ctx.fillStyle = "rgba(253, 251, 246, 0.9)";
  ctx.fillRect(inset + iw - dw - 5, inset + 5, dw, 34);
  ctx.fillStyle = C.stampInk;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(day, inset + iw - 5 - dw / 2, inset + 23);
  // category strip, bottom
  ctx.fillStyle = "rgba(253, 251, 246, 0.88)";
  ctx.fillRect(inset, inset + ih - 26, iw, 26);
  ctx.fillStyle = C.stampInk;
  ctx.font = `500 11px ${fonts.sans}`;
  setSpacing(ctx, 1.6);
  ctx.fillText(category.toUpperCase(), inset + iw / 2, inset + ih - 12, iw - 8);
  setSpacing(ctx, 0);
  ctx.restore();
}

function drawPostmark(ctx: CanvasRenderingContext2D, cx: number, cy: number, dayMonth: string, year: string, fonts: Fonts) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.translate(cx, cy);
  ctx.rotate((-7 * Math.PI) / 180);
  ctx.strokeStyle = C.accent;
  ctx.fillStyle = C.accent;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 41, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const y = -32 + i * 21;
    ctx.beginPath();
    ctx.moveTo(78, y);
    for (let k = 0; k < 4; k++) {
      ctx.quadraticCurveTo(78 + k * 32 + 8, y - 9, 78 + k * 32 + 16, y);
      ctx.quadraticCurveTo(78 + k * 32 + 24, y + 9, 78 + k * 32 + 32, y);
    }
    ctx.stroke();
  }
  // rim lettering
  const rim = "LITTLE POSTCARD · VIỆT NAM · ";
  ctx.font = `500 12px ${fonts.sans}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = [...rim];
  chars.forEach((ch, i) => {
    const a = (i / chars.length) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, -53.5);
    ctx.restore();
  });
  ctx.font = `500 22px ${fonts.serif}`;
  ctx.fillText(dayMonth, 0, -6);
  ctx.font = `500 13px ${fonts.sans}`;
  ctx.fillText(year, 0, 16);
  ctx.restore();
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderPostcardImage({
  message,
  stampSrc,
  link,
}: {
  message: PublicMessage;
  stampSrc: string;
  /** What the QR code opens. */
  link: string;
}): Promise<Blob> {
  const fonts = fontFamilies();
  const [year, month, day] = message.date.split("-");
  const dateLabel = formatMessageDate(message.date).toUpperCase();
  const sample = [dateLabel, message.title, message.message, message.closingLine ?? "", "Quét mã để mở Little Postcard"].join(" ");
  const titleFont = `italic 500 60px ${fonts.serif}`;
  const bodyFont = `400 44px ${fonts.serif}`;
  const closingFont = `italic 400 38px ${fonts.serif}`;
  const signFont = `italic 400 34px ${fonts.serif}`;
  const eyebrowFont = `600 21px ${fonts.sans}`;
  await Promise.all(
    [titleFont, bodyFont, closingFont, signFont, eyebrowFont, `400 24px ${fonts.sans}`, `500 30px ${fonts.serif}`].map((f) =>
      document.fonts.load(f, sample).catch(() => []),
    ),
  );
  const [stamp, qr] = await Promise.all([
    loadImage(stampSrc),
    // loaded on demand: only needed once someone sends a letter
    import("qrcode").then(({ default: QRCode }) => QRCode.create(link, { errorCorrectionLevel: "M" })),
  ]);

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  // ---- layout pass ----
  const cardX = MARGIN;
  const cardW = W - MARGIN * 2;
  const innerX = cardX + PAD;
  const innerW = cardW - PAD * 2;
  const stampW = 176;
  const stampH = 212;
  const beside = innerW - stampW - 36;
  const cardY = MARGIN;
  const stampBottom = cardY + PAD - 20 + stampH;

  let y = cardY + PAD + 14; // eyebrow baseline area
  const eyebrowY = y;
  y += 46;
  ctx.font = titleFont;
  const titleLines = wrap(ctx, message.title, () => beside);
  const titleY = y;
  const TITLE_LH = 72;
  y += titleLines.length * TITLE_LH + 22;
  ctx.font = bodyFont;
  const BODY_LH = 72;
  const bodyY = y;
  // a line sits beside the stamp while its top is above the (slightly rotated) stamp's bottom edge
  const bodyLines = wrap(ctx, message.message, (i) => (bodyY + 34 + i * BODY_LH - 40 < stampBottom + 14 ? beside : innerW));
  y += bodyLines.length * BODY_LH;
  let closingLines: string[] = [];
  const CLOSE_LH = 56;
  const closingY = y + 30;
  if (message.closingLine) {
    ctx.font = closingFont;
    closingLines = wrap(ctx, message.closingLine, () => innerW);
    y = closingY + closingLines.length * CLOSE_LH;
  }
  const signY = y + 56;
  y = signY + 40;
  const cardH = Math.max(y + PAD - cardY, stampBottom + 120 - cardY);

  const qrTop = cardY + cardH + 56;
  const QR_BOX = 232;
  const H = qrTop + QR_BOX + MARGIN;

  canvas.width = W;
  canvas.height = H;

  // ---- paint ----
  ctx.fillStyle = C.background;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.shadowColor = "rgba(70, 45, 30, 0.13)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = C.paper;
  roundRect(ctx, cardX, cardY, cardW, cardH, 6);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = C.border;
  ctx.lineWidth = 2;
  roundRect(ctx, cardX, cardY, cardW, cardH, 6);
  ctx.stroke();

  drawStamp(ctx, stamp, innerX + innerW - stampW + 14, cardY + PAD - 20, stampW, stampH, day, message.category, fonts);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = C.accent;
  ctx.font = eyebrowFont;
  setSpacing(ctx, 3);
  ctx.fillText(dateLabel, innerX, eyebrowY);
  setSpacing(ctx, 0);

  ctx.font = titleFont;
  titleLines.forEach((l, i) => ctx.fillText(l, innerX, titleY + 40 + i * TITLE_LH));

  ctx.fillStyle = C.ink;
  ctx.font = bodyFont;
  bodyLines.forEach((l, i) => ctx.fillText(l, innerX, bodyY + 34 + i * BODY_LH));

  ctx.fillStyle = C.muted;
  if (closingLines.length) {
    ctx.font = closingFont;
    closingLines.forEach((l, i) => ctx.fillText(l, innerX, closingY + 30 + i * CLOSE_LH));
  }
  ctx.font = signFont;
  ctx.fillText("— Little Postcard", innerX, signY + 20);

  drawPostmark(ctx, innerX + innerW - 150, cardY + cardH - PAD - 40, `${day}·${month}`, year, fonts);

  // ---- QR under the postcard ----
  const n = qr.modules.size;
  const quiet = 3;
  const cell = Math.floor((QR_BOX - 24) / (n + quiet * 2));
  const qrSize = cell * (n + quiet * 2);
  const qrX = cardX + 24;
  const qrY = qrTop + (QR_BOX - qrSize) / 2;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, qrX, qrY, qrSize, qrSize, 10);
  ctx.fill();
  ctx.fillStyle = C.ink;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.modules.get(r, c)) ctx.fillRect(qrX + (c + quiet) * cell, qrY + (r + quiet) * cell, cell, cell);
    }
  }

  const tx = qrX + qrSize + 40;
  const mid = qrTop + QR_BOX / 2;
  ctx.textAlign = "left";
  ctx.fillStyle = C.ink;
  ctx.font = `italic 500 40px ${fonts.serif}`;
  ctx.fillText("Quét mã để mở Little Postcard", tx, mid - 30, W - tx - MARGIN);
  ctx.fillStyle = C.muted;
  ctx.font = `400 24px ${fonts.sans}`;
  ctx.fillText("Mỗi ngày một lá thư nhỏ đang chờ bạn.", tx, mid + 14, W - tx - MARGIN);
  ctx.fillStyle = C.accent;
  ctx.font = `500 22px ${fonts.sans}`;
  ctx.fillText(link.replace(/^https?:\/\//, "").replace(/\/?(#.*)?$/, ""), tx, mid + 54, W - tx - MARGIN);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode the image"))), "image/png"),
  );
}
