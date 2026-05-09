/**
 * One-off: bullwhip 48×48 PNG 两帧（收起 / 挥打）。柄单侧螺旋避免「一捆棍」；
 * 鞭线为开放曲线，避免闭合套索感。大号光标用 whip-idle.svg。
 * Run: node tools/generate-whip-pixels.mjs
 */
import zlib from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, "..", "assets", "generated-effects");

const W = 48;
const H = 48;

const LASH = [52, 34, 26, 255];
const LASH_HI = [82, 54, 40, 255];
const LASH_TIP = [38, 26, 20, 255];
const CAP = [116, 72, 46, 255];
const GRIP_DARK = [154, 96, 54, 255];
const GRIP_LIGHT = [238, 214, 178, 255];
const SPARK = [248, 246, 255, 255];

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const typeData = Buffer.concat([typeBuf, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeData), 0);
  return Buffer.concat([len, typeData, crc]);
}

function encodePngRect(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const o = y * (width * 4 + 1) + 1 + x * 4;
      raw[o] = rgba[i];
      raw[o + 1] = rgba[i + 1];
      raw[o + 2] = rgba[i + 2];
      raw[o + 3] = rgba[i + 3];
    }
  }
  const compressed = zlib.deflateSync(raw);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr.writeUInt8(8, 8);
  ihdr.writeUInt8(6, 9);
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);
  return Buffer.concat([signature, chunk("IHDR", ihdr), chunk("IDAT", compressed), chunk("IEND", Buffer.alloc(0))]);
}

function encodePng(rgba) {
  return encodePngRect(W, H, rgba);
}

function blendOver(buf, x, y, c) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  const a = c[3] / 255;
  if (a >= 1) {
    buf[i] = c[0];
    buf[i + 1] = c[1];
    buf[i + 2] = c[2];
    buf[i + 3] = c[3];
    return;
  }
  const ba = buf[i + 3] / 255;
  const outA = a + ba * (1 - a);
  if (outA < 1e-6) return;
  buf[i] = Math.round((c[0] * a + buf[i] * ba * (1 - a)) / outA);
  buf[i + 1] = Math.round((c[1] * a + buf[i + 1] * ba * (1 - a)) / outA);
  buf[i + 2] = Math.round((c[2] * a + buf[i + 2] * ba * (1 - a)) / outA);
  buf[i + 3] = Math.round(outA * 255);
}

function thickLine(buf, x0, y0, x1, y1, halfW, c) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    for (let dy = -halfW; dy <= halfW; dy++) {
      for (let dx = -halfW; dx <= halfW; dx++) {
        blendOver(buf, x + dx, y + dy, c);
      }
    }
  }
}

/** 1px 折线（鞭身） */
function polylineThin(buf, points, c) {
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = Math.round(x0 + (x1 - x0) * t);
      const y = Math.round(y0 + (y1 - y0) * t);
      blendOver(buf, x, y, c);
    }
  }
}

/** 螺旋皮柄：中心一根 + 仅单侧色带，避免三条平行棍 */
function drawBullwhipHandle(buf, x0, y0, x1, y1) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  const len = Math.hypot(x1 - x0, y1 - y0) || 1;
  const px = -(y1 - y0) / len;
  const py = (x1 - x0) / len;
  blendOver(buf, x0, y0, CAP);
  blendOver(buf, x0 - 1, y0 + 1, CAP);
  blendOver(buf, x0 + 1, y0 + 1, CAP);
  for (let s = 0; s <= steps; s++) {
    const cx = Math.round(x0 + ((x1 - x0) * s) / steps);
    const cy = Math.round(y0 + ((y1 - y0) * s) / steps);
    blendOver(buf, cx, cy, CAP);
    const stripe = Math.floor(s / 2) % 2;
    const ox = Math.round(cx + px * 1.15);
    const oy = Math.round(cy + py * 1.15);
    blendOver(buf, ox, oy, stripe === 0 ? GRIP_LIGHT : GRIP_DARK);
  }
  blendOver(buf, x1, y1, CAP);
  blendOver(buf, x1 + 1, y1 - 1, CAP);
  blendOver(buf, x1 - 1, y1, CAP);
}

/** 末梢单像素（无分叉流苏） */
function drawLashTip(buf, x, y) {
  blendOver(buf, x, y, LASH_TIP);
}

/** 收起：开放下垂线，不绕回成环 */
function frameA() {
  const buf = new Uint8Array(W * H * 4);
  drawBullwhipHandle(buf, 9, 42, 20, 27);
  const lash = [
    [20, 27],
    [19, 31],
    [17, 36],
    [13, 39],
    [9, 40],
    [6, 38],
    [5, 34],
    [6, 30],
    [9, 28],
    [7, 32],
    [6, 36],
  ];
  polylineThin(buf, lash, LASH);
  polylineThin(
    buf,
    [
      [13, 39],
      [12, 38],
    ],
    LASH_HI,
  );
  drawLashTip(buf, 6, 36);
  return buf;
}

/** 挥打：开放甩出弧线 + 梢部亮点 */
function frameB() {
  const buf = new Uint8Array(W * H * 4);
  drawBullwhipHandle(buf, 7, 39, 21, 24);
  const lash = [
    [21, 24],
    [25, 19],
    [31, 14],
    [37, 10],
    [43, 7],
    [45, 8],
    [44, 12],
    [41, 15],
    [37, 16],
  ];
  polylineThin(buf, lash, LASH);
  polylineThin(
    buf,
    [
      [37, 10],
      [38, 9],
    ],
    LASH_HI,
  );
  blendOver(buf, 37, 16, SPARK);
  blendOver(buf, 38, 15, SPARK);
  drawLashTip(buf, 37, 16);
  return buf;
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const bufA = frameA();
fs.writeFileSync(path.join(OUT_DIR, "whip-pixel-a.png"), encodePng(bufA));
fs.writeFileSync(path.join(OUT_DIR, "whip-pixel-b.png"), encodePng(frameB()));
fs.writeFileSync(path.join(OUT_DIR, "whip-cursor.png"), encodePng(bufA));
console.log("Wrote whip-pixel-a/b.png, whip-cursor.png (48×48, cursor = 收起帧) ->", OUT_DIR);
