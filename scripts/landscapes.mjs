/*
 * Draws the pixel landscapes behind the product scenes: `node scripts/landscapes.mjs`.
 *
 * Each is a tiny PNG with a handful of flat colours, one pixel per cell, shown at eight times its size. Every picture
 * repeats from left to right, so it fills a stage of any width and its clouds can drift for ever.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const OUT = new URL("../public/scenes/", import.meta.url);
const W = 240;

/* Noise that repeats every `W` cells. */
const rand = (x, y, seed) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 2147483647 - 58);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const ease = (t) => t * t * (3 - 2 * t);
function noise(x, y, cell, squash, seed) {
  const cols = W / cell;
  const gx = x / cell;
  const gy = (y * squash) / cell;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const tx = ease(gx - x0);
  const ty = ease(gy - y0);
  const at = (i, j) => rand(((i % cols) + cols) % cols, j, seed);
  const top = at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx;
  const low = at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx;
  return top * (1 - ty) + low * ty;
}
/** Several sizes of noise on top of each other, 0 to 1. `cells` must divide `W`. */
const layers = (x, y, cells, squash, seed) => {
  let sum = 0;
  let weight = 0;
  cells.forEach((c, i) => {
    const w = 1 / (i + 1) ** 1.15;
    sum += w * noise(x, y, c, squash, seed + i * 17);
    weight += w;
  });
  return sum / weight;
};

/* A PNG with a palette. `null` in the palette is see-through. */
const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
};
function save(name, w, h, palette, cell) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 3, 0, 0, 0], 8);
  const raw = Buffer.alloc(h * (w + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[y * (w + 1) + 1 + x] = cell(x, y);
  const rgb = Buffer.from(palette.flatMap((c) => (c ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : [0, 0, 0])));
  const alpha = Buffer.from(palette.map((c) => (c ? 255 : 0)));
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head),
    chunk("PLTE", rgb),
    chunk("tRNS", alpha),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  writeFileSync(new URL(`${name}.png`, OUT), png);
  console.log(`${name}.png`, `${w}x${h}`, `${(png.length / 1024).toFixed(1)} kB`);
}

/** Clouds: a level per cell, see-through where there is sky. `body(y)` says how cloudy each height is. */
function clouds(name, h, seed, palette, body, squash = 2.6) {
  save(name, W, h, [null, ...palette], (x, y) => {
    const v = layers(x, y, [60, 30, 15, 8, 5], squash, seed) + body(y / h);
    const steps = palette.length;
    const from = 0.56;
    const step = 0.075;
    if (v < from) return 0;
    return Math.min(steps, 1 + Math.floor((v - from) / step));
  });
}

/** Hills, from the far ridge to the near one. Each is [how high, how rough, seed, colour]. */
function hills(name, h, ridges) {
  const lines = ridges.map(([top, rough, seed]) => Array.from({ length: W }, (_, x) => Math.round(h * top - (layers(x, 0, [80, 40, 16, 6], 1, seed) - 0.5) * h * rough)));
  save(name, W, h, [null, ...ridges.map((r) => r[3])], (x, y) => {
    for (let i = ridges.length - 1; i >= 0; i--) if (y >= lines[i][x]) return i + 1;
    return 0;
  });
}

const TONES = { deep: "#2a1859", low: "#37207a", mid: "#4a2da0", high: "#6440c9", light: "#8a66ea" };

// Banks of cloud that thicken towards the foot of the picture.
clouds("bank", 100, 11, [TONES.low, TONES.mid, TONES.high, TONES.light], (y) => (y - 0.62) * 0.42);
// Loose clouds all over.
clouds("loose", 100, 43, [TONES.low, TONES.mid, TONES.high, TONES.light], (y) => -0.02 - Math.abs(y - 0.5) * 0.12, 2.2);
// Long flat strands.
clouds("strands", 100, 74, [TONES.low, TONES.mid, TONES.high], (y) => -0.01 + (y - 0.5) * 0.12, 6);
// Ranges of hills.
hills("hills", 100, [
  [0.5, 0.75, 5, TONES.low],
  [0.66, 0.6, 21, TONES.mid],
  [0.84, 0.45, 39, TONES.high],
]);

/* The mark, sixty cells high, from the same outline the logo is drawn with. */
const source = readFileSync(new URL("../components/Logo.tsx", import.meta.url), "utf8").match(/const MARK = "([^"]+)"/)[1];
const loops = [];
for (const [, op, args] of source.matchAll(/([MCZ])([^MCZ]*)/g)) {
  const n = (args.match(/-?[\d.]+/g) ?? []).map(Number);
  if (op === "M") loops.push([[n[0], n[1]]]);
  const loop = loops.at(-1);
  if (op === "C")
    for (let i = 0; i < n.length; i += 6) {
      const [x0, y0] = loop.at(-1);
      for (let k = 1; k <= 8; k++) {
        const t = k / 8;
        const u = 1 - t;
        const at = (a, b, c, d) => u ** 3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t ** 3 * d;
        loop.push([at(x0, n[i], n[i + 2], n[i + 4]), at(y0, n[i + 1], n[i + 3], n[i + 5])]);
      }
    }
}
const inside = (x, y) => {
  let odd = false;
  for (const l of loops)
    for (let i = 0, j = l.length - 1; i < l.length; j = i++)
      if (l[i][1] > y !== l[j][1] > y && x < ((l[j][0] - l[i][0]) * (y - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) odd = !odd;
  return odd;
};
const ROWS = 60;
const scale = 552.5 / ROWS;
save("unicorn", Math.ceil(387.25 / scale), ROWS, [null, "#e6dbff"], (x, y) => {
  let hit = 0;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (inside((x + (i + 0.5) / 4) * scale, (y + (j + 0.5) / 4) * scale)) hit++;
  return hit >= 7 ? 1 : 0;
});
