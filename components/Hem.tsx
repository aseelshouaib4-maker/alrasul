const W = 1440; // viewBox width; stretched to the page width
const H = 160; // viewBox height; stretched to the hem's CSS height
const N = 6; // spans across the width

/** Catmull-Rom through the points, as cubic Béziers; the fill runs a little past the bottom so no seam shows. */
function wave(ys: number[]) {
  const pts = ys.map((y, k) => [(k / N) * W, y]);
  let d = `M0 ${H + 8}L0 ${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < N; k++) {
    const p0 = pts[Math.max(0, k - 1)];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[Math.min(N, k + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${[...c1, ...c2, ...p2].map((v) => v.toFixed(1)).join(" ")}`;
  }
  return `${d}L${W} ${H + 8}Z`;
}
const waveShape = (shift: number, gain: number) =>
  wave(
    Array.from({ length: N + 1 }, (_, k) => H - H * Math.min(0.96, gain * (0.22 + 0.5 * (0.5 + 0.5 * Math.sin(0.6 + shift + k * 0.95))))),
  );

// The earlier flowing edge, held still: a white front and a turquoise layer just behind it.
export const FRONT = waveShape(0, 0.92);
export const BACK = waveShape(0.9, 1.12);

/**
 * The page's top edge as it rises over the fixed hero: the wave, held still.
 * It sits in a clear band at the top of the sheet, so the hero shows above the
 * wave and the white starts under it.
 */
export default function Hem() {
  return (
    <svg className="hem" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <path className="hem__back" d={BACK} />
      <path className="hem__front" d={FRONT} />
    </svg>
  );
}
