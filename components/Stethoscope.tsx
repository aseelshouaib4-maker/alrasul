/**
 * Line drawing of a stethoscope (replaces the globe in the contact reference).
 * Tubes are drawn as hollow outlines: a dark stroke with a white core on top.
 * Every path uses pathLength=1 so Contact.tsx can draw it in.
 */
const TUBE =
  "M238 222 C238 290 184 318 194 362 C204 406 288 410 328 374 C364 342 352 296 392 276 C414 265 434 262 446 272";
const EAR_L = "M186 56 C192 112 198 166 236 206";
const EAR_R = "M290 56 C284 112 278 166 240 206";
const SPRING = "M193 122 Q238 140 283 122";
const STEM = "M446 272 L463 289";

export default function Stethoscope({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="140 20 420 420" fill="none" aria-hidden>
      {/* ground shadow */}
      <ellipse cx="410" cy="404" rx="120" ry="10" fill="rgba(11,15,20,.05)" />

      {/* ear tubes (thin metal) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d={EAR_L} pathLength={1} className="steth__ink" strokeWidth={6} />
        <path d={EAR_R} pathLength={1} className="steth__ink" strokeWidth={6} />
        <path d={EAR_L} pathLength={1} className="steth__core" strokeWidth={3} />
        <path d={EAR_R} pathLength={1} className="steth__core" strokeWidth={3} />
        <path d={SPRING} pathLength={1} className="steth__ink" strokeWidth={4} />
        <path d={SPRING} pathLength={1} className="steth__core" strokeWidth={1.8} />
      </g>

      {/* ear tips */}
      <g className="steth__part">
        <rect x="172" y="30" width="22" height="30" rx="11" transform="rotate(-18 183 45)" className="steth__solid" />
        <rect x="282" y="30" width="22" height="30" rx="11" transform="rotate(18 293 45)" className="steth__solid" />
      </g>

      {/* main tubing (flexible) */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d={TUBE} pathLength={1} className="steth__ink" strokeWidth={12} />
        <path d={TUBE} pathLength={1} className="steth__core" strokeWidth={8} />
        <path d={STEM} pathLength={1} className="steth__ink" strokeWidth={8} />
        <path d={STEM} pathLength={1} className="steth__core" strokeWidth={4.5} />
      </g>

      {/* Y-joint */}
      <g className="steth__part">
        <rect x="228" y="200" width="20" height="24" rx="6" className="steth__solid" />
      </g>

      {/* chest piece */}
      <g className="steth__part">
        <circle cx="488" cy="314" r="40" className="steth__solid" />
        <circle cx="488" cy="314" r="31" className="steth__ring" />
        <circle cx="488" cy="314" r="22" className="steth__ring steth__ring--soft" />
        <path d="M466 296 A28 28 0 0 1 488 286" className="steth__shine" />
      </g>
    </svg>
  );
}
