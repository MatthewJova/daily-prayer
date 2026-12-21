import type { Prayer } from "@/lib/types";

const WIDTH = 1080;
const HEIGHT = 1350;

function token(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

function fade(color: string): string {
  return color.replace(/[\d.]+\)$/, "0)");
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];

  for (const paragraph of text.split(/\r?\n/)) {
    let current = "";
    for (const original of paragraph.split(/\s+/).filter(Boolean)) {
      let word = original;
      while (ctx.measureText(word).width > maxWidth && word.length > 1) {
        let cut = word.length - 1;
        while (cut > 1 && ctx.measureText(`${word.slice(0, cut)}-`).width > maxWidth) {
          cut -= 1;
        }
        if (current) lines.push(current);
        current = `${word.slice(0, cut)}-`;
        word = word.slice(cut);
      }

      const candidate = current ? `${current} ${word}` : word;
      if (current && ctx.measureText(candidate).width > maxWidth) {
        lines.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);
  }

  return lines;
}

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Membuat kartu doa 9:16 memakai design token tema yang sedang aktif. */
export function createPrayerCardImage(prayer: Prayer): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.reject(new Error("Kanvas tidak tersedia."));

  const canvasColor = token("--bg-canvas", "#f7f3ec");
  const cardColor = token("--bg-card", "#fcf9f4");
  const subtleColor = token("--bg-subtle", "#efe9df");
  const lineColor = token("--border-subtle", "#e3dacd");
  const primaryColor = token("--text-primary", "#2a2622");
  const mutedColor = token("--text-muted", "#6e655b");
  const accentColor = token("--accent-primary", "#7c8c78");
  const accentSolid = token("--accent-solid", "#5e6f5a");
  const onAccent = token("--on-accent", "#fcf9f4");
  const secondaryColor = token("--accent-secondary", "#a8644b");
  const shadowColor = token("--shadow-glass", "rgba(42, 38, 34, 0.22)");
  const glowOne = token("--glow-one", "rgba(124, 140, 120, 0.13)");
  const glowTwo = token("--glow-two", "rgba(168, 100, 75, 0.14)");
  const glowThree = token("--glow-three", "rgba(124, 140, 120, 0.11)");

  ctx.fillStyle = canvasColor;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  const glow = (x: number, y: number, radius: number, color: string) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, fade(color));
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  };
  glow(130, 110, 620, glowOne);
  glow(950, 240, 560, glowTwo);
  glow(540, 1180, 620, glowThree);

  // Kartu kertas hangat dengan shadow lembut.
  ctx.save();
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  roundRect(ctx, 64, 96, 952, 1098, 44);
  ctx.fillStyle = cardColor;
  ctx.fill();
  ctx.restore();
  roundRect(ctx, 64, 96, 952, 1098, 44);
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  const left = 136;
  const right = 944;

  // Brand.
  roundRect(ctx, left, 150, 56, 56, 18);
  ctx.fillStyle = accentSolid;
  ctx.fill();
  ctx.strokeStyle = onAccent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(left + 28, 164);
  ctx.lineTo(left + 28, 192);
  ctx.moveTo(left + 17, 178);
  ctx.lineTo(left + 39, 178);
  ctx.stroke();

  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = primaryColor;
  ctx.font = '600 34px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText("Daily Prayer", left + 74, 177);
  ctx.fillStyle = mutedColor;
  ctx.font = '22px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText("tempat berdoa bersama", left + 74, 203);

  // Eyebrow.
  ctx.fillStyle = accentColor;
  ctx.font = '600 22px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText("SEBUAH DOA UNTUK HARI INI", left, 292);

  // Tanda kutip.
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = accentColor;
  ctx.font = '120px Georgia, "Times New Roman", serif';
  ctx.fillText("“", left - 8, 410);
  ctx.restore();

  // Isi doa: ukuran menyesuaikan agar tetap masuk.
  const areaTop = 442;
  const areaHeight = 558;
  const maxWidth = right - left;
  let fontSize = 46;
  let lines: string[] = [];
  let lineHeight = fontSize * 1.55;

  while (fontSize >= 30) {
    ctx.font = `${fontSize}px Georgia, "Times New Roman", serif`;
    lines = wrapText(ctx, prayer.prayer, maxWidth);
    lineHeight = fontSize * 1.55;
    if (lines.length * lineHeight <= areaHeight) break;
    fontSize -= 2;
  }

  ctx.font = `${fontSize}px Georgia, "Times New Roman", serif`;
  const maxLines = Math.floor(areaHeight / lineHeight);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = `${last.replace(/…$/, "").trimEnd()}…`;
  }

  ctx.fillStyle = primaryColor;
  lines.forEach((line, index) => {
    ctx.fillText(line, left, areaTop + fontSize + index * lineHeight);
  });

  // Pemisah.
  ctx.beginPath();
  ctx.moveTo(left, 1042);
  ctx.lineTo(right, 1042);
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Nama dalam pill + tanggal.
  ctx.font = '600 26px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  const name = prayer.name || "Anonymous";
  const pillWidth = ctx.measureText(name).width + 76;
  roundRect(ctx, left, 1076, pillWidth, 54, 27);
  ctx.fillStyle = subtleColor;
  ctx.fill();
  ctx.fillStyle = secondaryColor;
  ctx.fillText(name, left + 38, 1111);

  const date = formatDate(prayer.createdAt);
  if (date) {
    ctx.fillStyle = mutedColor;
    ctx.font = '22px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = "right";
    ctx.fillText(date, right, 1111);
    ctx.textAlign = "left";
  }

  // Footer di bawah kartu.
  ctx.fillStyle = mutedColor;
  ctx.font = '24px ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("Satu doa kecil, beban jadi lebih ringan.", WIDTH / 2, 1288);
  ctx.textAlign = "left";

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Gambar kartu tidak bisa dibuat."));
    }, "image/png");
  });
}
