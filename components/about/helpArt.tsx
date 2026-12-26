/**
 * The patient's part, one line drawing per habit, in the pen of the open
 * positions' drawings (components/careers/jobArt.tsx): ink, with one stroke of
 * the brand turquoise. Drawn on a 120 grid. Decorative.
 */
const A = { stroke: "var(--turquoise-deep)" } as const;

const HELP_ART: Record<string, React.ReactNode> = {
  // two speech bubbles
  message: (
    <>
      <path d="M22 18h54a7 7 0 0 1 7 7v30a7 7 0 0 1-7 7H46L30 77V62h-8a7 7 0 0 1-7-7V25a7 7 0 0 1 7-7z" />
      <path {...A} d="M30 34h38M30 46h24" />
      <path d="M93 42h5a7 7 0 0 1 7 7v30a7 7 0 0 1-7 7h-6v15L76 86H57a7 7 0 0 1-7-7v-3" />
    </>
  ),
  // a name card on its clip
  "id-card": (
    <>
      <path d="M22 34h76a7 7 0 0 1 7 7v52a7 7 0 0 1-7 7H22a7 7 0 0 1-7-7V41a7 7 0 0 1 7-7z" />
      <path d="M50 34V22a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v12M50 44h20" />
      <circle cx="40" cy="63" r="8" />
      <path d="M26 87c0-8 6-12 14-12s14 4 14 12" />
      <path {...A} d="M66 62h26M66 74h26M66 86h15" />
    </>
  ),
  // a bottle of tablets and a capsule
  pill: (
    <>
      <path d="M24 16h48v15H24zM30 31v9c-5 2-8 6-8 11v46a7 7 0 0 0 7 7h22M66 31v9c5 2 8 6 8 11v4" />
      <path d="M34 16v15M44 16v15M54 16v15M64 16v15" />
      <path {...A} d="M22 58h30M22 82h24M36 64v12M30 70h12" />
      <g transform="rotate(45 80 82)">
        <rect x="67" y="56" width="26" height="52" rx="13" />
        <path d="M67 82h26" />
      </g>
    </>
  ),
  // hand soap
  hand: (
    <>
      <path d="M22 52h46a7 7 0 0 1 7 7v38a7 7 0 0 1-7 7H22a7 7 0 0 1-7-7V59a7 7 0 0 1 7-7z" />
      <path d="M35 52V41h20v11M45 41V28M31 28h32a14 14 0 0 1 14 14h-9c0-3-2-5-5-5H31z" />
      <path {...A} d="M45 66v24M33 78h24" />
      <circle {...A} cx="92" cy="60" r="6" />
      <circle {...A} cx="101" cy="42" r="4" />
      <circle {...A} cx="88" cy="82" r="3.500" />
    </>
  ),
};

export const HelpArt = ({ name, className }: { name: string; className?: string }) => (
  <svg className={className} viewBox="0 0 120 120" fill="none" stroke="var(--ink)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {HELP_ART[name]}
  </svg>
);
