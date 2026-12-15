type Picture = "bank" | "loose" | "strands" | "hills";
/** Which picture, and which edge of the stage it keeps to. */
type Layer = [Picture, "top" | "bottom" | "center"];

/** The pictures are 240 by 100 cells (see scripts/landscapes.mjs) and a cell is eight pixels on the page. */
const WIDTH = 240 * 8;
const HEIGHT = 100 * 8;
const DRIFT: Record<Picture, string> = { bank: "320s", loose: "240s", strands: "200s", hills: "" };

/** The pixel sky behind a product scene. Clouds drift slowly; hills stay where they are. Flat colours only. */
export function Landscape({ layers }: { layers: Layer[] }) {
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden bg-night" aria-hidden>
      {layers.map(([l, edge]) => (
        <div
          key={l}
          className={`absolute inset-y-0 left-0 ${DRIFT[l] ? "drift" : ""}`}
          style={{
            right: -WIDTH,
            backgroundImage: `url(/scenes/${l}.png)`,
            backgroundSize: `${WIDTH}px ${HEIGHT}px`,
            backgroundPosition: `left ${edge}`,
            backgroundRepeat: "repeat-x",
            imageRendering: "pixelated",
            animationDuration: DRIFT[l] || undefined,
          }}
        />
      ))}
    </div>
  );
}
