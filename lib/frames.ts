import { FRAMES, MESSAGE_MAX, WEDDING_DATE, type Frame } from "./frame-data";

export { FRAMES, MESSAGE_MAX, WEDDING_DATE, type Frame };

const OUT_W = 1200;
const BAND_H = 240;
const SERIF = "'Playfair Display', Georgia, serif";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Gambar tidak dapat dimuat."));
    img.src = src;
  });
}

// Isi slot dengan foto tanpa distorsi (seperti object-fit: cover).
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

// Ucapan ditulis di area bawah bingkai, di tengah, maksimal tiga baris.
function drawMessage(ctx: CanvasRenderingContext2D, text: string, frame: Frame, top: number, height: number) {
  ctx.font = `italic 46px ${SERIF}`;
  ctx.fillStyle = frame.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const maxWidth = OUT_W - 180;
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const shown = lines.slice(0, 3);
  const lineH = 60;
  const firstY = top + height / 2 + 24 - ((shown.length - 1) * lineH) / 2;

  // Garis kecil sebagai pemisah di atas ucapan.
  ctx.fillStyle = frame.ink;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(OUT_W / 2 - 40, top + 40, 80, 2);
  ctx.globalAlpha = 1;

  shown.forEach((l, i) => ctx.fillText(l, OUT_W / 2, firstY + i * lineH));
}

// Menyusun hasil akhir: latar bingkai, foto tamu di slot, lalu bingkai asli di atas.
export async function composePhotobooth(frame: Frame, shots: string[], message: string): Promise<Blob> {
  try {
    await document.fonts.load(`italic 46px ${SERIF}`);
  } catch {
    // Jika font gagal dimuat, canvas memakai font cadangan.
  }

  const scale = OUT_W / frame.width;
  const frameH = Math.round(frame.height * scale);
  const text = message.trim();
  const bandH = text ? BAND_H : 0;

  const canvas = document.createElement("canvas");
  canvas.width = OUT_W;
  canvas.height = frameH + bandH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas tidak tersedia di browser ini.");

  ctx.fillStyle = frame.band;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const [template, ...photos] = await Promise.all([loadImage(frame.file), ...shots.map(loadImage)]);

  frame.slots.forEach((slot, i) => {
    // Sedikit diperlebar agar tidak ada celah tipis di tepi slot.
    drawCover(ctx, photos[i], slot[0] * OUT_W - 2, slot[1] * frameH - 2, slot[2] * OUT_W + 4, slot[3] * frameH + 4);
  });

  ctx.drawImage(template, 0, 0, OUT_W, frameH);
  if (frame.overlay) {
    const overlay = await loadImage(frame.overlay);
    ctx.drawImage(overlay, 0, 0, OUT_W, frameH);
  }

  if (text) drawMessage(ctx, text, frame, frameH, bandH);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Hasil foto gagal dibuat."))), "image/jpeg", 0.92)
  );
}
