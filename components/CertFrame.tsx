"use client";

import { useId } from "react";

const W = 240;
const H = 310;
const PAD = 12;

/**
 * Ornate "cheque" frame outline: concave (bitten) corners and a raised panel in
 * the middle of every side, like a classic label frame. `i` insets the whole
 * shape so the same drawing gives the outer line, the inner line and the
 * picture area.
 */
function framePath(i: number) {
  const L = i;
  const T = i;
  const R = W - i;
  const B = H - i;
  const r = 18 - i * 0.5; // corner bite radius
  const s = 12; // straight run before each raised panel
  const c = 16; // length of the curve into the panel
  const k = 8 - i * 0.35; // how far the panel stands out
  const p = (n: number) => +n.toFixed(2);
  return [
    `M ${p(L)} ${p(T + r)}`,
    `A ${p(r)} ${p(r)} 0 0 0 ${p(L + r)} ${p(T)}`,
    `L ${p(L + r + s)} ${p(T)}`,
    `C ${p(L + r + s + c * 0.45)} ${p(T)} ${p(L + r + s + c * 0.55)} ${p(T - k)} ${p(L + r + s + c)} ${p(T - k)}`,
    `L ${p(R - r - s - c)} ${p(T - k)}`,
    `C ${p(R - r - s - c * 0.55)} ${p(T - k)} ${p(R - r - s - c * 0.45)} ${p(T)} ${p(R - r - s)} ${p(T)}`,
    `L ${p(R - r)} ${p(T)}`,
    `A ${p(r)} ${p(r)} 0 0 0 ${p(R)} ${p(T + r)}`,
    `L ${p(R)} ${p(T + r + s)}`,
    `C ${p(R)} ${p(T + r + s + c * 0.45)} ${p(R + k)} ${p(T + r + s + c * 0.55)} ${p(R + k)} ${p(T + r + s + c)}`,
    `L ${p(R + k)} ${p(B - r - s - c)}`,
    `C ${p(R + k)} ${p(B - r - s - c * 0.55)} ${p(R)} ${p(B - r - s - c * 0.45)} ${p(R)} ${p(B - r - s)}`,
    `L ${p(R)} ${p(B - r)}`,
    `A ${p(r)} ${p(r)} 0 0 0 ${p(R - r)} ${p(B)}`,
    `L ${p(R - r - s)} ${p(B)}`,
    `C ${p(R - r - s - c * 0.45)} ${p(B)} ${p(R - r - s - c * 0.55)} ${p(B + k)} ${p(R - r - s - c)} ${p(B + k)}`,
    `L ${p(L + r + s + c)} ${p(B + k)}`,
    `C ${p(L + r + s + c * 0.55)} ${p(B + k)} ${p(L + r + s + c * 0.45)} ${p(B)} ${p(L + r + s)} ${p(B)}`,
    `L ${p(L + r)} ${p(B)}`,
    `A ${p(r)} ${p(r)} 0 0 0 ${p(L)} ${p(B - r)}`,
    `L ${p(L)} ${p(B - r - s)}`,
    `C ${p(L)} ${p(B - r - s - c * 0.45)} ${p(L - k)} ${p(B - r - s - c * 0.55)} ${p(L - k)} ${p(B - r - s - c)}`,
    `L ${p(L - k)} ${p(T + r + s + c)}`,
    `C ${p(L - k)} ${p(T + r + s + c * 0.55)} ${p(L)} ${p(T + r + s + c * 0.45)} ${p(L)} ${p(T + r + s)}`,
    "Z",
  ].join(" ");
}

const OUTER = framePath(0);
const INNER = framePath(9);
const AREA = framePath(15);

/**
 * A certificate in a drawn frame. Pass `src` once the certificate images are
 * ready; until then a labelled paper placeholder is shown.
 */
export default function CertFrame({ src, label }: { src?: string; label: string }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className="cert-frame">
      <svg viewBox={`${-PAD} ${-PAD} ${W + PAD * 2} ${H + PAD * 2}`} aria-hidden>
        <defs>
          <clipPath id={`area${id}`}>
            <path d={AREA} />
          </clipPath>
          <linearGradient id={`paper${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fdfbf6" />
            <stop offset="1" stopColor="#f1f7f4" />
          </linearGradient>
          <pattern id={`rule${id}`} width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="0.9" fill="rgba(16,41,42,.09)" />
          </pattern>
        </defs>

        {/* picture area */}
        <g clipPath={`url(#area${id})`} className="cert-frame__paper">
          <rect x="0" y="0" width={W} height={H} fill={`url(#paper${id})`} />
          {src ? (
            <image href={src} x="0" y="0" width={W} height={H} preserveAspectRatio="xMidYMid slice" />
          ) : (
            <g>
              <rect x="0" y="0" width={W} height={H} fill={`url(#rule${id})`} />
              {/* placeholder certificate: seal + text lines */}
              <circle cx={W / 2} cy="92" r="30" fill="none" stroke="var(--turquoise)" strokeWidth="2" />
              <circle cx={W / 2} cy="92" r="22" fill="rgba(71,190,191,.12)" stroke="var(--turquoise)" strokeWidth="1" />
              <path
                d={`M${W / 2 - 9} 92 l6 6 l12 -13`}
                fill="none"
                stroke="var(--turquoise)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <rect x={W / 2 - 58} y="146" width="116" height="7" rx="3.5" fill="rgba(16,41,42,.16)" />
              <rect x={W / 2 - 78} y="166" width="156" height="5" rx="2.5" fill="rgba(16,41,42,.09)" />
              <rect x={W / 2 - 66} y="180" width="132" height="5" rx="2.5" fill="rgba(16,41,42,.09)" />
              <rect x={W / 2 - 40} y="232" width="80" height="2" rx="1" fill="rgba(16,41,42,.2)" />
            </g>
          )}
        </g>

        <path d={INNER} pathLength={1} className="cert-frame__inner" />
        <path d={OUTER} pathLength={1} className="cert-frame__outer" />
      </svg>
      {!src && <span className="visual__tag cert-frame__tag">{label}</span>}
    </div>
  );
}
