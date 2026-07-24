#!/usr/bin/env node
// Bake the raw 1024px generations in art/raw/ into the small committed sprites
// under public/sprites/. Fully local, no API calls, dependency-free (Node zlib).
//
// Per sprite this can:
//   - lumkey:  drop dark web-cell fill to transparency (cobweb only; the model
//              insists on filling the gaps between silk threads)
//   - despeck: remove isolated saturated pixels on grey stone (niche, crypt-bg)
//   - trim:    crop to the alpha bounding box
//   - factor:  integer box-downscale (1024 raw px -> chunky art px)
//
// Usage:
//   node scripts/bake-sprites.mjs            # all
//   node scripts/bake-sprites.mjs cobweb     # one

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW_DIR = join(ROOT, "art", "raw");
const OUT_DIR = join(ROOT, "public", "sprites");

const BAKE = {
  torch: { factor: 6, trim: true },
  gargoyle: { factor: 6, trim: true },
  cobweb: { factor: 6, trim: true, lumkey: true },
  niche: { factor: 5, trim: true, despeck: true },
  "tomb-ring": { factor: 5, trim: true },
  // Graded cooler: the generation came out warm gold; shift toward the crypt's
  // blue-green bone (hue rotate + desaturate, luminance untouched so the shading
  // detail is preserved).
  "bone-ring": { factor: 4, trim: true, grade: { hueShift: 115, satScale: 0.32 } },
  // Masthead logo: displayed ~58px, baked at ~2x for crisp retina pixels. No grade -
  // the generation landed in-palette (dark stone, necro-green octocat, ember rune).
  "logo-d20": { factor: 8, trim: true },
  "arch-frame": { factor: 5, trim: true },
  "thorn-ring": { factor: 5, trim: true },
  "wax-seal": { factor: 6, trim: true },
  frame: { factor: 4, trim: true },
  d20: { factor: 6, trim: true },
  "crypt-bg": { factor: 4, despeck: true },
};

// ---------- PNG decode (RGBA8 / RGB8, non-interlaced, as gpt-image-1 emits) ----------

function decodePng(buf) {
  let p = 8;
  let width = 0, height = 0, depth = 0, ctype = 0, interlace = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString("ascii", p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      depth = data[8];
      ctype = data[9];
      interlace = data[12];
    }
    if (type === "IDAT") idat.push(data);
    if (type === "IEND") break;
    p += 12 + len;
  }
  if (depth !== 8 || (ctype !== 6 && ctype !== 2) || interlace !== 0) {
    throw new Error(`Unsupported PNG (depth ${depth} ctype ${ctype} interlace ${interlace})`);
  }
  const ch = ctype === 6 ? 4 : 3;
  const stride = width * ch;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const lines = Buffer.alloc(height * stride);
  const paeth = (a, b, c) => {
    const q = a + b - c;
    const pa = Math.abs(q - a), pb = Math.abs(q - b), pc = Math.abs(q - c);
    return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
  };
  let sp = 0;
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const f = raw[sp++];
    const line = lines.subarray(y * stride, (y + 1) * stride);
    for (let x = 0; x < stride; x++) {
      const rb = raw[sp++];
      const a = x >= ch ? line[x - ch] : 0;
      const b = prev[x];
      const c = x >= ch ? prev[x - ch] : 0;
      let v;
      if (f === 0) v = rb;
      else if (f === 1) v = rb + a;
      else if (f === 2) v = rb + b;
      else if (f === 3) v = rb + ((a + b) >> 1);
      else v = rb + paeth(a, b, c);
      line[x] = v & 255;
    }
    prev = line;
  }
  // normalise to RGBA
  const px = Buffer.alloc(width * height * 4, 255);
  for (let i = 0, o = 0; i < width * height; i++, o += 4) {
    const s = i * ch;
    px[o] = lines[s];
    px[o + 1] = lines[s + 1];
    px[o + 2] = lines[s + 2];
    if (ch === 4) px[o + 3] = lines[s + 3];
  }
  return { width, height, px };
}

// ---------- PNG encode (RGBA8, filter 0) ----------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

function encodePng({ width, height, px }) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // depth
  ihdr[9] = 6; // RGBA
  const stride = width * 4;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter none
    px.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------- processing passes ----------

const at = (im, x, y) => (y * im.width + x) * 4;

// Cobweb: threads are bright bone, the baked cell fill is dark navy. Key on
// luminance with a soft ramp so anti-aliased thread edges survive.
function lumkey(im) {
  for (let y = 0; y < im.height; y++) {
    for (let x = 0; x < im.width; x++) {
      const o = at(im, x, y);
      const a = im.px[o + 3];
      if (a === 0) continue;
      const lum = 0.3 * im.px[o] + 0.59 * im.px[o + 1] + 0.11 * im.px[o + 2];
      if (lum < 60) im.px[o + 3] = 0;
      else if (lum < 95) im.px[o + 3] = Math.round(a * ((lum - 60) / 35));
    }
  }
}

// Remove isolated saturated pixels on grey stone (stray red/green/cyan bits the
// model sprinkles in). Clustered colour (moss patches) survives the isolation test.
function despeck(im) {
  const chroma = (o) =>
    Math.max(im.px[o], im.px[o + 1], im.px[o + 2]) -
    Math.min(im.px[o], im.px[o + 1], im.px[o + 2]);
  const hot = 70;
  const fixes = [];
  for (let y = 0; y < im.height; y++) {
    for (let x = 0; x < im.width; x++) {
      const o = at(im, x, y);
      if (im.px[o + 3] === 0 || chroma(o) <= hot) continue;
      let hotNeighbours = 0;
      let r = 0, g = 0, b = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= im.width || ny >= im.height) continue;
          const no = at(im, nx, ny);
          if (im.px[no + 3] === 0) continue;
          if (chroma(no) > hot) hotNeighbours++;
          else {
            r += im.px[no];
            g += im.px[no + 1];
            b += im.px[no + 2];
            n++;
          }
        }
      }
      if (hotNeighbours <= 1 && n > 0) {
        fixes.push([o, Math.round(r / n), Math.round(g / n), Math.round(b / n)]);
      }
    }
  }
  for (const [o, r, g, b] of fixes) {
    im.px[o] = r;
    im.px[o + 1] = g;
    im.px[o + 2] = b;
  }
  return fixes.length;
}

// Colour grade: rotate hue and scale saturation in HSL, leaving lightness (and so
// all shading/dither detail) untouched. Used to pull a too-warm generation onto the
// crypt palette without spending another API call.
function grade(im, { hueShift = 0, satScale = 1 }) {
  for (let i = 0; i < im.width * im.height; i++) {
    const o = i * 4;
    if (im.px[o + 3] === 0) continue;
    const r = im.px[o] / 255, g = im.px[o + 1] / 255, b = im.px[o + 2] / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    if (d === 0) continue; // grey: nothing to rotate
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;

    h = (h + hueShift / 360) % 1;
    if (h < 0) h += 1;
    const s2 = Math.min(1, Math.max(0, s * satScale));

    const q = l < 0.5 ? l * (1 + s2) : l + s2 - l * s2;
    const p = 2 * l - q;
    const chan = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    im.px[o] = Math.round(chan(h + 1 / 3) * 255);
    im.px[o + 1] = Math.round(chan(h) * 255);
    im.px[o + 2] = Math.round(chan(h - 1 / 3) * 255);
  }
}

function trim(im) {
  let minX = im.width, minY = im.height, maxX = -1, maxY = -1;
  for (let y = 0; y < im.height; y++) {
    for (let x = 0; x < im.width; x++) {
      if (im.px[at(im, x, y) + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) throw new Error("trim: image is fully transparent");
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  const px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    im.px.copy(px, y * w * 4, at(im, minX, y + minY), at(im, minX, y + minY) + w * 4);
  }
  return { width: w, height: h, px };
}

// Alpha-weighted box downscale; keeps pixel-art edges crisp enough for
// image-rendering: pixelated at display time.
function downscale(im, f) {
  const w = Math.floor(im.width / f);
  const h = Math.floor(im.height / f);
  const px = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0, a = 0, n = 0;
      for (let dy = 0; dy < f; dy++) {
        for (let dx = 0; dx < f; dx++) {
          const o = at(im, x * f + dx, y * f + dy);
          const pa = im.px[o + 3];
          r += im.px[o] * pa;
          g += im.px[o + 1] * pa;
          b += im.px[o + 2] * pa;
          a += pa;
          n++;
        }
      }
      const o = (y * w + x) * 4;
      const outA = Math.round(a / n);
      px[o + 3] = outA < 24 ? 0 : outA;
      if (a > 0) {
        px[o] = Math.round(r / a);
        px[o + 1] = Math.round(g / a);
        px[o + 2] = Math.round(b / a);
      }
    }
  }
  return { width: w, height: h, px };
}

// ---------- main ----------

async function bake(name, cfg) {
  const src = await readFile(join(RAW_DIR, `${name}.png`));
  let im = decodePng(src);
  if (cfg.grade) grade(im, cfg.grade);
  if (cfg.lumkey) lumkey(im);
  if (cfg.despeck) {
    const n = despeck(im);
    if (n) process.stdout.write(`(despecked ${n}) `);
  }
  if (cfg.trim) im = trim(im);
  im = downscale(im, cfg.factor);
  const out = encodePng(im);
  const file = join(OUT_DIR, `${name}.png`);
  await writeFile(file, out);
  console.log(`${name}: ${im.width}x${im.height}, ${(out.length / 1024).toFixed(1)} KB`);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const only = process.argv.slice(2);
  const names = only.length ? only : Object.keys(BAKE);
  for (const name of names) {
    const cfg = BAKE[name];
    if (!cfg) {
      console.error(`Unknown sprite "${name}". Options: ${Object.keys(BAKE).join(", ")}`);
      process.exitCode = 1;
      continue;
    }
    process.stdout.write(`• `);
    await bake(name, cfg);
  }
}

main().catch((err) => {
  console.error("\n" + err.message);
  process.exit(1);
});
