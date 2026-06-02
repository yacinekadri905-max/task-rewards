#!/usr/bin/env node
/**
 * Generates Crystal Coin PWA icons (192×192, 512×512, 180×180) as PNG files
 * using only Node.js built-ins — no npm deps required.
 */
import { deflateSync } from "zlib";
import { writeFileSync, mkdirSync } from "fs";

// ─── CRC-32 ───────────────────────────────────────────────────────────────────

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++)
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeB = Buffer.from(type, "ascii");
  const lenB = Buffer.allocUnsafe(4);
  lenB.writeUInt32BE(data.length);
  const crcIn = Buffer.concat([typeB, data]);
  const crcB = Buffer.allocUnsafe(4);
  crcB.writeUInt32BE(crc32(crcIn));
  return Buffer.concat([lenB, typeB, data, crcB]);
}

// ─── Pixel painter ────────────────────────────────────────────────────────────

function lerp(a, b, t) {
  return Math.round(a + (b - a) * Math.max(0, Math.min(1, t)));
}

function paintPixel(nx, ny) {
  // nx, ny ∈ [-1, 1]
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);

  // Rounded-square clipping mask (like iOS app icon)
  const r = 0.88;
  const cr = 0.22;
  const inBg =
    ax < r &&
    ay < r &&
    !(
      ax > r - cr &&
      ay > r - cr &&
      Math.sqrt((ax - (r - cr)) ** 2 + (ay - (r - cr)) ** 2) > cr
    );

  if (!inBg) return [0, 0, 0, 0]; // transparent

  // ── Background: radial deep-purple gradient ──────────────────────────────
  const dist = Math.sqrt(nx * nx + ny * ny);
  const bg = Math.max(0, 1 - dist / 1.1);
  let red   = lerp(16, 38, bg);
  let green = lerp(4,  14, bg);
  let blue  = lerp(36, 80, bg);

  // ── Crystal diamond (rhombus) ────────────────────────────────────────────
  const diamond = ax + ay;

  if (diamond < 0.64) {
    // Choose facet quadrant colour
    const topRight   = nx > 0 && ny < 0; // lighter
    const bottomLeft = nx < 0 && ny > 0; // darker

    let yr, yg, yb;
    if (diamond < 0.22) {
      yr = 255; yg = 235; yb = 100; // bright core
    } else if (diamond < 0.42) {
      yr = topRight ? 255 : bottomLeft ? 195 : 245;
      yg = topRight ? 215 : bottomLeft ? 148 : 197;
      yb = topRight ?  60 : bottomLeft ?  10 :  24;
    } else {
      yr = topRight ? 240 : bottomLeft ? 180 : 220;
      yg = topRight ? 195 : bottomLeft ? 128 : 172;
      yb = topRight ?  35 : bottomLeft ?   5 :  14;
    }

    // Facet separation lines
    const fH  = Math.abs(ny) < 0.018 && diamond < 0.64;
    const fV  = Math.abs(nx) < 0.018 && diamond < 0.64;
    const fD1 = Math.abs(nx - ny) < 0.022 && diamond < 0.64;
    const fD2 = Math.abs(nx + ny) < 0.022 && diamond < 0.64;
    if (fH || fV || fD1 || fD2) {
      yr = Math.round(yr * 0.68);
      yg = Math.round(yg * 0.68);
      yb = Math.round(yb * 0.68);
    }

    red = yr; green = yg; blue = yb;
  } else if (diamond < 0.74) {
    // Soft purple glow halo around diamond
    const t = (diamond - 0.64) / 0.10;
    red   = lerp(red   + 55, red,   t);
    green = lerp(green + 18, green, t);
    blue  = lerp(blue  + 80, blue,  t);
  }

  // ── Sparkle — top-right ──────────────────────────────────────────────────
  const spx = nx - 0.44, spy = ny + 0.43;
  const spLen = 0.11;
  const inSpark =
    (Math.abs(spx) < 0.028 && Math.abs(spy) < spLen) ||
    (Math.abs(spx) < spLen && Math.abs(spy) < 0.028);
  if (inSpark && Math.sqrt(spx * spx + spy * spy) < spLen + 0.01) {
    const t = Math.max(0, 1 - Math.sqrt(spx * spx + spy * spy) / spLen);
    red   = lerp(red,   255, t);
    green = lerp(green, 242, t);
    blue  = lerp(blue,  120, t);
  }

  // ── Sparkle — bottom-left (smaller) ─────────────────────────────────────
  const spx2 = nx + 0.40, spy2 = ny - 0.37;
  const spLen2 = 0.065;
  const inSpark2 =
    (Math.abs(spx2) < 0.018 && Math.abs(spy2) < spLen2) ||
    (Math.abs(spx2) < spLen2 && Math.abs(spy2) < 0.018);
  if (inSpark2 && Math.sqrt(spx2 * spx2 + spy2 * spy2) < spLen2 + 0.008) {
    const t = Math.max(0, 1 - Math.sqrt(spx2 * spx2 + spy2 * spy2) / spLen2) * 0.75;
    red   = lerp(red,   255, t);
    green = lerp(green, 235, t);
    blue  = lerp(blue,  140, t);
  }

  return [
    Math.min(255, Math.max(0, red)),
    Math.min(255, Math.max(0, green)),
    Math.min(255, Math.max(0, blue)),
    255,
  ];
}

// ─── PNG builder ──────────────────────────────────────────────────────────────

function buildPNG(size) {
  const half = size / 2;
  const rowBytes = size * 4 + 1; // filter byte + RGBA row
  const raw = Buffer.allocUnsafe(size * rowBytes);

  for (let y = 0; y < size; y++) {
    raw[y * rowBytes] = 0; // filter: None
    for (let x = 0; x < size; x++) {
      const nx = (x - half + 0.5) / half;
      const ny = (y - half + 0.5) / half; // +y = down in PNG
      const [r, g, b, a] = paintPixel(nx, -ny); // flip y so top is up
      const off = y * rowBytes + 1 + x * 4;
      raw[off] = r; raw[off + 1] = g; raw[off + 2] = b; raw[off + 3] = a;
    }
  }

  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8]  = 8; // bit depth
  ihdr[9]  = 6; // RGBA
  ihdr[10] = ihdr[11] = ihdr[12] = 0;

  const idat = deflateSync(raw, { level: 8 });

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), // PNG signature
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ─── Generate & write ─────────────────────────────────────────────────────────

const outDir = "artifacts/rewards-preview/public/icons";
mkdirSync(outDir, { recursive: true });

for (const size of [180, 192, 512]) {
  const png = buildPNG(size);
  const dest = `${outDir}/icon-${size}.png`;
  writeFileSync(dest, png);
  console.log(`✓ ${dest}  (${(png.length / 1024).toFixed(1)} KB)`);
}

console.log("Done!");
