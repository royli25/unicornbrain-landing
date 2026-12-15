import { hash } from "@/lib/identicon";

/**
 * An agent's face blown up to the size of a wall: the flat pattern behind a purple scene. Full at the sides, empty in
 * the middle, mirrored like the faces. When `shift` changes a few cells turn over. `clear` is how much of the width, from
 * the middle out, always stays empty for text.
 */
export function PixelField({ seed, cols, rows, shift = 0, clear = 0, className = "fill-purple-deep" }: { seed: string; cols: number; rows: number; shift?: number; clear?: number; className?: string }) {
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const side = Math.min(x, cols - 1 - x);
      const fill = 78 - (side / (cols / 2)) * 92;
      if (fill <= 0 || side >= (cols / 2) * (1 - clear)) continue;
      const flipped = shift > 0 && hash(`${seed}/${side}/${y}/${shift}`) % 100 < 14;
      const on = hash(`${seed}/${side}/${y}`) % 100 < fill !== flipped;
      cells.push(
        <rect key={`${x}-${y}`} x={x} y={y} width={1.01} height={1.01} className={`transition-opacity duration-700 ease-out ${className}`} opacity={on ? 1 : 0} />,
      );
    }
  }
  return (
    <svg className="absolute inset-0 size-full" viewBox={`0 0 ${cols} ${rows}`} preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden>
      {cells}
    </svg>
  );
}
