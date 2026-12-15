/*
 * An agent's face, drawn the way the desktop app draws it: a 5×5 grid mirrored down the
 * middle, the same for the same id every time. Here the three colour bands are tones of purple instead of twelve hues.
 */

export type Cell = [x: number, y: number];

const TONES: Array<[string, string, string]> = [
  ["#d3c0ff", "#a57cff", "#7a3ff2"],
  ["#a57cff", "#ffffff", "#7a3ff2"],
  ["#ffffff", "#d3c0ff", "#a57cff"],
  ["#7a3ff2", "#a57cff", "#d3c0ff"],
  ["#a57cff", "#7a3ff2", "#ffffff"],
];

/** Which colour band each of the five rows is in. */
export const BAND = [0, 0, 1, 1, 2];

/** A stable number from a string (FNV-1a). */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function identiconOf(id: string): { frames: Cell[][]; colors: [string, string, string] } {
  for (let attempt = 0; ; attempt++) {
    let h = hash(`${id || "?"}#${attempt}`);
    const next = () => (h = hash(`${h}:`));
    const half = Array.from({ length: 15 }, () => next() % 100 < 48);
    const on = (x: number, y: number) => half[y * 3 + (x > 2 ? 4 - x : x)];
    const rows = [0, 1, 2, 3, 4];
    const count = half.filter(Boolean).length;
    const middle = rows.filter((y) => on(2, y)).length;
    const used = rows.filter((y) => on(0, y) || on(1, y) || on(2, y)).length;
    const sides = rows.some((y) => on(0, y) || on(1, y));
    if ((count < 6 || count > 11 || middle < 2 || used < 4 || !sides) && attempt < 50) continue;

    const colors = TONES[next() % TONES.length];
    const cellsOf = (bits: boolean[]) => {
      const out: Cell[] = [];
      for (const y of rows) for (let x = 0; x < 5; x++) if (bits[y * 3 + (x > 2 ? 4 - x : x)]) out.push([x, y]);
      return out;
    };
    const steps: boolean[][] = [half];
    for (let k = 0; k < 3; k++) {
      const bits = [...steps[steps.length - 1]];
      const i = next() % 15;
      let j = next() % 15;
      if (j === i) j = (j + 7) % 15;
      bits[i] = !bits[i];
      bits[j] = !bits[j];
      steps.push(bits);
    }
    return { frames: [0, 1, 2, 3, 2, 1].map((k) => cellsOf(steps[k])), colors };
  }
}
