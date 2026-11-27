/**
 * clip-path circle() percentages are relative to sqrt(w² + h²) / √2.
 * Returns the radius (in that unit) that reaches the farthest corner from an
 * origin like "50% 88%", for any aspect ratio, plus a small margin.
 */
export function coverRadius(origin: string) {
  const [x, y] = origin.split(" ").map((v) => parseFloat(v) / 100);
  const fx = Math.max(x, 1 - x);
  const fy = Math.max(y, 1 - y);
  return Math.ceil(Math.SQRT2 * Math.max(fx, fy) * 100) + 4;
}
