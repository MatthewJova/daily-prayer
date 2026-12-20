import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";

const outputDir = path.join(process.cwd(), "public");
fs.mkdirSync(outputDir, { recursive: true });

function crc32(buffer) {
  let crc = ~0;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (~crc) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type, "ascii");
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([length, name, data, checksum]);
}

function createPng(width, height, pixels) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function blank(width, height) {
  return Buffer.alloc(width * height * 4);
}

function setPixel(pixels, width, x, y, color, alpha = 1) {
  const offset = (y * width + x) * 4;
  const background = [
    pixels[offset],
    pixels[offset + 1],
    pixels[offset + 2],
  ];
  for (let channel = 0; channel < 3; channel += 1) {
    pixels[offset + channel] = Math.round(
      background[channel] * (1 - alpha) + color[channel] * alpha,
    );
  }
  pixels[offset + 3] = 255;
}

function smoothstep(edge0, edge1, value) {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function icon(size, maskable) {
  const pixels = blank(size, size);
  const scale = maskable ? 0.74 : 1;
  const rose = [210, 104, 124];
  const gold = [224, 160, 74];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const nx = (x + 0.5) / size - 0.5;
      const ny = (y + 0.5) / size - 0.5;
      const blend = (ny + 0.5) * 0.45;
      const bg = [
        Math.round(255 * (1 - blend) + 255 * blend),
        Math.round(250 * (1 - blend) + 232 * blend),
        Math.round(244 * (1 - blend) + 230 * blend),
      ];
      setPixel(pixels, size, x, y, bg);

      const distance = Math.hypot(nx, ny);
      const circleAlpha = 1 - smoothstep(0.33 * scale, 0.345 * scale, distance);
      setPixel(pixels, size, x, y, rose, circleAlpha);

      const halfWidth = 0.045 * scale;
      const halfLength = 0.19 * scale;
      const vertical =
        (1 - smoothstep(halfWidth, halfWidth + 0.006, Math.abs(nx))) *
        (1 - smoothstep(halfLength, halfLength + 0.006, Math.abs(ny)));
      const horizontal =
        (1 - smoothstep(halfWidth, halfWidth + 0.006, Math.abs(ny))) *
        (1 - smoothstep(halfLength, halfLength + 0.006, Math.abs(nx)));
      const crossAlpha = Math.max(vertical, horizontal);
      setPixel(pixels, size, x, y, [255, 255, 255], crossAlpha);

      if (!maskable && distance > 0.3 && distance < 0.325) {
        setPixel(pixels, size, x, y, gold, 0.45);
      }
    }
  }

  return createPng(size, size, pixels);
}

fs.writeFileSync(path.join(outputDir, "icon-192.png"), icon(192, false));
fs.writeFileSync(path.join(outputDir, "icon-512.png"), icon(512, false));
fs.writeFileSync(
  path.join(outputDir, "icon-512-maskable.png"),
  icon(512, true),
);

console.log("Generated app icons in public/");
