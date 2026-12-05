import { formatMessageDate } from "@/lib/daily-messages/date";
import type { PublicMessage } from "@/lib/daily-messages/library";

/**
 * Draws today's letter as a shareable postcard image (PNG, 1080 × 1350, the 4:5 frame
 * chat apps and Instagram show whole): the Little Postcard mark on top, the postcard
 * on textured paper, and under it a QR code that opens the site.
 *
 * "scene": the backdrop is the category's stamp painting, softly blurred and warmed,
 * like the podcast posters. "paper": a plain linen backdrop.
 * Always in the light palette, whatever theme the reader uses.
 */
export type PostcardLook = "scene" | "paper";

const W = 1080;
const H = 1350;
const C = {
  linen: "#efe7da",
  paper: "#fdfaf3",
  rule: "rgba(166, 111, 91, 0.34)",
  stampTint: "#f3ebe4",
  ink: "#2a2622",
  muted: "#7d776f",
  accent: "#a66f5b",
  stampInk: "#7a4a39",
  cream: "#fbf3e6",
};

interface Fonts {
  serif: string;
  sans: string;
}

function fontFamilies(): Fonts {
  const style = getComputedStyle(document.body);
  return {
    // generic families last: if a web font fails to load, the card degrades to a like font, not the browser default
    serif: `${style.getPropertyValue("--font-cormorant").trim() || '"Cormorant Garamond"'}, Georgia, serif`,
    sans: `${style.getPropertyValue("--font-inter").trim() || "Inter"}, system-ui, -apple-system, "Segoe UI", sans-serif`,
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

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Fine paper grain as a repeatable pattern. */
function grain(ctx: CanvasRenderingContext2D, strength: number) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 160;
  const t = tile.getContext("2d")!;
  const img = t.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() < 0.5 ? 0 : 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.random() * strength;
  }
  t.putImageData(img, 0, 0);
  return ctx.createPattern(tile, "repeat")!;
}

/** A soft, warm backdrop from the stamp painting: shrink-and-enlarge blur, which every browser does. */
function paintScene(ctx: CanvasRenderingContext2D, img: HTMLImageElement | null, height: number) {
  if (img) {
    const small = document.createElement("canvas");
    small.width = 27;
    small.height = 34;
    const s = small.getContext("2d")!;
    s.imageSmoothingQuality = "high";
    const scale = Math.max(small.width / img.naturalWidth, small.height / img.naturalHeight);
    const sw = small.width / scale;
    const sh = small.height / scale;
    s.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, small.width, small.height);
    const mid = document.createElement("canvas");
    mid.width = 135;
    mid.height = 169;
    const m = mid.getContext("2d")!;
    m.imageSmoothingQuality = "high";
    m.drawImage(small, 0, 0, mid.width, mid.height);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(mid, -40, -50, W + 80, height + 100);
  } else {
    ctx.fillStyle = "#8a6a52";
    ctx.fillRect(0, 0, W, height);
  }
  // warm it, and keep the top and bottom dark enough for cream lettering
  ctx.fillStyle = "rgba(92, 58, 34, 0.2)";
  ctx.fillRect(0, 0, W, height);
  const g = ctx.createLinearGradient(0, 0, 0, height);
  g.addColorStop(0, "rgba(38, 24, 14, 0.62)");
  g.addColorStop(0.2, "rgba(38, 24, 14, 0.18)");
  g.addColorStop(0.72, "rgba(38, 24, 14, 0.18)");
  g.addColorStop(1, "rgba(38, 24, 14, 0.66)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, height);
  const glow = ctx.createRadialGradient(W * 0.78, height * 0.16, 20, W * 0.78, height * 0.16, W * 0.75);
  glow.addColorStop(0, "rgba(255, 196, 120, 0.22)");
  glow.addColorStop(1, "rgba(255, 196, 120, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, height);
}

function paintLinen(ctx: CanvasRenderingContext2D, height: number) {
  ctx.fillStyle = C.linen;
  ctx.fillRect(0, 0, W, height);
  const v = ctx.createRadialGradient(W / 2, height * 0.45, W * 0.3, W / 2, height * 0.45, W * 0.95);
  v.addColorStop(0, "rgba(120, 90, 60, 0)");
  v.addColorStop(1, "rgba(120, 90, 60, 0.16)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, height);
  ctx.fillStyle = grain(ctx, 26);
  ctx.fillRect(0, 0, W, height);
}

/** The Little Postcard mark: an arched window with the sun over hills, and the wordmark. */
function drawMark(ctx: CanvasRenderingContext2D, cy: number, color: string, fonts: Fonts) {
  ctx.save();
  ctx.font = `500 50px ${fonts.serif}`;
  const word = "Little Postcard";
  const ww = ctx.measureText(word).width;
  const iw = 58;
  const ih = 74;
  const gap = 22;
  const x0 = (W - (iw + gap + ww)) / 2;
  const top = cy - ih / 2;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  // arch
  ctx.beginPath();
  ctx.moveTo(x0, top + ih);
  ctx.lineTo(x0, top + iw / 2);
  ctx.arc(x0 + iw / 2, top + iw / 2, iw / 2, Math.PI, 0);
  ctx.lineTo(x0 + iw, top + ih);
  ctx.closePath();
  ctx.stroke();
  // sun and rays on the horizon
  const hx = x0 + iw / 2;
  const hy = top + ih * 0.5;
  ctx.beginPath();
  ctx.arc(hx, hy, 8.5, Math.PI, 0);
  ctx.stroke();
  for (let k = 0; k < 5; k++) {
    const a = Math.PI + (k + 0.5) * (Math.PI / 5);
    ctx.beginPath();
    ctx.moveTo(hx + Math.cos(a) * 13, hy + Math.sin(a) * 13);
    ctx.lineTo(hx + Math.cos(a) * 19, hy + Math.sin(a) * 19);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x0 + 6, hy);
  ctx.lineTo(x0 + iw - 6, hy);
  ctx.stroke();
  // hills
  ctx.beginPath();
  ctx.moveTo(x0 + 2, hy + 16);
  ctx.quadraticCurveTo(x0 + 16, hy + 6, x0 + 28, hy + 15);
  ctx.quadraticCurveTo(x0 + 42, hy + 4, x0 + iw - 2, hy + 14);
  ctx.moveTo(x0 + 2, hy + 27);
  ctx.quadraticCurveTo(x0 + 22, hy + 18, x0 + 36, hy + 26);
  ctx.quadraticCurveTo(x0 + 46, hy + 20, x0 + iw - 2, hy + 25);
  ctx.stroke();
  // wordmark
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.fillText(word, x0 + iw + gap, cy + 8);
  ctx.font = `500 14px ${fonts.sans}`;
  setSpacing(ctx, 9);
  ctx.fillText("PROJECT", x0 + iw + gap + 3, cy + 34);
  setSpacing(ctx, 0);
  ctx.restore();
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
  ctx.shadowColor = "rgba(70, 45, 30, 0.18)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = C.stampTint;
  ctx.fillRect(0, 0, w, h);
  ctx.shadowColor = "transparent";
  ctx.fillStyle = C.paper;
  const r = 5;
  const step = 15.5;
  for (let px = step / 2; px < w; px += step) {
    ctx.beginPath(); ctx.arc(px, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px, h, r, 0, Math.PI * 2); ctx.fill();
  }
  for (let py = step / 2; py < h; py += step) {
    ctx.beginPath(); ctx.arc(0, py, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w, py, r, 0, Math.PI * 2); ctx.fill();
  }
  const inset = 12;
  const iw = w - inset * 2;
  const ih = h - inset * 2;
  if (img) {
    const scale = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
    const sw = iw / scale;
    const sh = ih / scale;
    ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, inset, inset, iw, ih);
  }
  ctx.font = `500 27px ${fonts.serif}`;
  const dw = ctx.measureText(day).width + 13;
  ctx.fillStyle = "rgba(253, 251, 246, 0.9)";
  ctx.fillRect(inset + iw - dw - 5, inset + 5, dw, 31);
  ctx.fillStyle = C.stampInk;
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(day, inset + iw - 5 - dw / 2, inset + 21);
  ctx.fillStyle = "rgba(253, 251, 246, 0.88)";
  ctx.fillRect(inset, inset + ih - 24, iw, 24);
  ctx.fillStyle = C.stampInk;
  ctx.font = `500 10px ${fonts.sans}`;
  setSpacing(ctx, 1.4);
  ctx.fillText(category.toUpperCase(), inset + iw / 2, inset + ih - 11, iw - 8);
  setSpacing(ctx, 0);
  ctx.restore();
}

function drawPostmark(ctx: CanvasRenderingContext2D, cx: number, cy: number, dayMonth: string, year: string, fonts: Fonts) {
  ctx.save();
  ctx.globalAlpha = 0.48;
  ctx.translate(cx, cy);
  ctx.rotate((-8 * Math.PI) / 180);
  ctx.strokeStyle = C.accent;
  ctx.fillStyle = C.accent;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const y = -28 + i * 19;
    ctx.beginPath();
    ctx.moveTo(68, y);
    for (let k = 0; k < 4; k++) {
      ctx.quadraticCurveTo(68 + k * 28 + 7, y - 8, 68 + k * 28 + 14, y);
      ctx.quadraticCurveTo(68 + k * 28 + 21, y + 8, 68 + k * 28 + 28, y);
    }
    ctx.stroke();
  }
  const rim = "LITTLE POSTCARD · VIỆT NAM · ";
  ctx.font = `500 11px ${fonts.sans}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const chars = [...rim];
  chars.forEach((ch, i) => {
    const a = (i / chars.length) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, -47);
    ctx.restore();
  });
  ctx.font = `500 20px ${fonts.serif}`;
  ctx.fillText(dayMonth, 0, -5);
  ctx.font = `500 12px ${fonts.sans}`;
  ctx.fillText(year, 0, 14);
  ctx.restore();
}

export async function renderPostcardImage({
  message,
  stampSrc,
  link,
  look = "scene",
}: {
  message: PublicMessage;
  stampSrc: string;
  /** What the QR code opens. */
  link: string;
  look?: PostcardLook;
}): Promise<Blob> {
  const fonts = fontFamilies();
  const [year, month, day] = message.date.split("-");
  const dateLabel = formatMessageDate(message.date).toUpperCase();
  const sample = [dateLabel, message.title, message.message, message.closingLine ?? "", "Quét mã để mở lá thư Little Postcard"].join(" ");
  const fontsToLoad = [
    `italic 500 56px ${fonts.serif}`,
    `400 40px ${fonts.serif}`,
    `italic 400 34px ${fonts.serif}`,
    `500 50px ${fonts.serif}`,
    `600 20px ${fonts.sans}`,
    `400 22px ${fonts.sans}`,
  ];
  const loadFonts = () => Promise.all(fontsToLoad.map((f) => document.fonts.load(f, sample).catch(() => [])));
  await loadFonts();
  // one more try if a face is still missing (a dropped request on a weak connection)
  if (!fontsToLoad.every((f) => document.fonts.check(f, sample))) await loadFonts();
  const [stamp, qr] = await Promise.all([
    loadImage(stampSrc),
    // loaded on demand: only needed once someone sends a letter
    import("qrcode").then(({ default: QRCode }) => QRCode.create(link, { errorCorrectionLevel: "M" })),
  ]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  // ---- layout: the largest body size that keeps the 4:5 frame ----
  const cardX = 72;
  const cardW = W - cardX * 2;
  const PAD = 64;
  const innerX = cardX + PAD;
  const innerW = cardW - PAD * 2;
  const cardTop = 196;
  const stampW = 150;
  const stampH = 184;
  const stampY = cardTop + PAD - 22;
  const stampBottom = stampY + stampH;
  const beside = innerW - stampW - 30;
  const QR_ROW = 176;
  const bottomGap = 52;

  const layoutFor = (size: number) => {
    const lh = Math.round(size * 1.62);
    ctx.font = `italic 500 56px ${fonts.serif}`;
    // balanced title: the narrowest measure that keeps the same number of lines, so no word is left alone
    let titleW = beside;
    let titleLines = wrap(ctx, message.title, () => titleW);
    if (titleLines.length > 1) {
      for (let w = beside - 8; w > beside * 0.5; w -= 8) {
        const t = wrap(ctx, message.title, () => w);
        if (t.length > titleLines.length) break;
        titleW = w;
      }
      titleLines = wrap(ctx, message.title, () => titleW);
    }
    const titleY = cardTop + PAD + 18 + 30 + 46;
    let y = titleY + (titleLines.length - 1) * 64 + 40;
    ctx.font = `400 ${size}px ${fonts.serif}`;
    const bodyY = y + size; // first baseline
    const bodyLines = wrap(ctx, message.message, (i) => (bodyY + i * lh - size < stampBottom + 12 ? beside : innerW));
    y = bodyY + (bodyLines.length - 1) * lh;
    let closingLines: string[] = [];
    let closingY = y;
    if (message.closingLine) {
      ctx.font = `italic 400 34px ${fonts.serif}`;
      closingLines = wrap(ctx, message.closingLine, () => innerW - 40);
      closingY = y + 70;
      y = closingY + (closingLines.length - 1) * 48;
    }
    const signY = y + 64;
    const cardH = Math.max(signY + 46 + PAD - 20 - cardTop, stampBottom + 150 - cardTop);
    return { size, lh, titleLines, bodyLines, closingLines, titleY, bodyY, closingY, signY, cardH };
  };
  const maxCardH = H - cardTop - 40 - QR_ROW - bottomGap;
  let L = layoutFor(40);
  for (const size of [38, 36, 34, 32]) {
    if (L.cardH <= maxCardH) break;
    L = layoutFor(size);
  }
  const height = Math.max(H, cardTop + L.cardH + 40 + QR_ROW + bottomGap);
  canvas.height = height;

  // ---- backdrop and mark ----
  if (look === "scene") paintScene(ctx, stamp, height);
  else paintLinen(ctx, height);
  drawMark(ctx, 100, look === "scene" ? C.cream : C.accent, fonts);

  // ---- the postcard ----
  ctx.save();
  ctx.shadowColor = look === "scene" ? "rgba(20, 10, 4, 0.38)" : "rgba(70, 45, 30, 0.16)";
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = C.paper;
  roundRect(ctx, cardX, cardTop, cardW, L.cardH, 4);
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, cardX, cardTop, cardW, L.cardH, 4);
  ctx.clip();
  ctx.fillStyle = grain(ctx, 16);
  ctx.fillRect(cardX, cardTop, cardW, L.cardH);
  // soft warm light across the paper
  const sheen = ctx.createLinearGradient(cardX, cardTop, cardX + cardW, cardTop + L.cardH);
  sheen.addColorStop(0, "rgba(255, 236, 205, 0)");
  sheen.addColorStop(1, "rgba(214, 176, 140, 0.10)");
  ctx.fillStyle = sheen;
  ctx.fillRect(cardX, cardTop, cardW, L.cardH);
  ctx.restore();
  // double rule
  ctx.strokeStyle = C.rule;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cardX + 22, cardTop + 22, cardW - 44, L.cardH - 44);
  ctx.lineWidth = 0.8;
  ctx.strokeRect(cardX + 28, cardTop + 28, cardW - 56, L.cardH - 56);

  drawStamp(ctx, stamp, innerX + innerW - stampW + 6, stampY, stampW, stampH, day, message.category, fonts);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = C.accent;
  ctx.font = `600 20px ${fonts.sans}`;
  setSpacing(ctx, 3.2);
  ctx.fillText(dateLabel, innerX, cardTop + PAD + 18);
  setSpacing(ctx, 0);

  ctx.font = `italic 500 56px ${fonts.serif}`;
  L.titleLines.forEach((l, i) => ctx.fillText(l, innerX, L.titleY + i * 64));
  // a short brush stroke under the title
  const fy = L.titleY + (L.titleLines.length - 1) * 64 + 24;
  ctx.strokeStyle = "rgba(166, 111, 91, 0.55)";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(innerX + 2, fy);
  ctx.quadraticCurveTo(innerX + 60, fy - 7, innerX + 120, fy - 1);
  ctx.stroke();

  ctx.fillStyle = C.ink;
  ctx.font = `400 ${L.size}px ${fonts.serif}`;
  L.bodyLines.forEach((l, i) => ctx.fillText(l, innerX, L.bodyY + i * L.lh));

  ctx.fillStyle = C.muted;
  if (L.closingLines.length) {
    ctx.font = `italic 400 34px ${fonts.serif}`;
    L.closingLines.forEach((l, i) => ctx.fillText(l, innerX, L.closingY + i * 48));
  }
  ctx.font = `italic 400 32px ${fonts.serif}`;
  ctx.fillText("— Little Postcard", innerX, L.signY);

  drawPostmark(ctx, innerX + innerW - 150, cardTop + L.cardH - PAD - 34, `${day}·${month}`, year, fonts);

  // ---- QR under the postcard ----
  const rowTop = cardTop + L.cardH + 40;
  const n = qr.modules.size;
  const quiet = 2;
  const cell = Math.floor((QR_ROW - 20) / (n + quiet * 2));
  const qrSize = cell * (n + quiet * 2);
  const tag = qrSize + 20;
  const tagX = cardX + 6;
  const tagY = rowTop + (QR_ROW - tag) / 2;
  ctx.save();
  ctx.shadowColor = "rgba(20, 10, 4, 0.22)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = C.paper;
  roundRect(ctx, tagX, tagY, tag, tag, 14);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = C.ink;
  const qx = tagX + 10;
  const qy = tagY + 10;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.modules.get(r, c)) ctx.fillRect(qx + (c + quiet) * cell, qy + (r + quiet) * cell, cell, cell);
    }
  }

  const onBackdrop = look === "scene";
  const tx = tagX + tag + 36;
  const mid = rowTop + QR_ROW / 2;
  const maxW = W - tx - cardX;
  ctx.textAlign = "left";
  ctx.fillStyle = onBackdrop ? C.cream : C.ink;
  ctx.font = `italic 500 40px ${fonts.serif}`;
  ctx.fillText("Quét mã để mở lá thư", tx, mid - 22, maxW);
  ctx.fillStyle = onBackdrop ? "rgba(251, 243, 230, 0.78)" : C.muted;
  ctx.font = `400 22px ${fonts.sans}`;
  ctx.fillText("Mỗi ngày một lá thư nhỏ đang chờ bạn.", tx, mid + 18, maxW);
  ctx.fillStyle = onBackdrop ? "#f3c9a6" : C.accent;
  ctx.font = `500 21px ${fonts.sans}`;
  ctx.fillText(link.replace(/^https?:\/\//, "").replace(/\/?(#.*)?$/, ""), tx, mid + 54, maxW);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode the image"))), "image/png"),
  );
}
