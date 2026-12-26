/**
 * One line drawing per open position, in a single pen: ink, with one stroke of
 * the brand turquoise. Drawn on a 120 grid. Decorative.
 */
const A = { stroke: "var(--turquoise)" } as const;

const JOB_ART: Record<string, React.ReactNode> = {
  // a drip
  "icu-nurse": (
    <>
      <path d="M52 20v-5a6 6 0 0 1 12 0v5" />
      <path d="M42 20h32a5 5 0 0 1 5 5v36c0 8-6 13-13 13H50c-7 0-13-5-13-13V25a5 5 0 0 1 5-5z" />
      <path {...A} d="M37 46c7-4 14 4 21 0s14-4 21 0" />
      <path d="M58 27v11M52.500 32.500h11M71 55h8M71 62h8" />
      <path d="M58 74v6M52 80h12v11a6 6 0 0 1-12 0z" />
      <path {...A} d="M58 97c0 12 14 14 24 9s12-18 5-26" />
    </>
  ),
  // a mortar and pestle
  pharmacist: (
    <>
      <path d="M63 46 81 15a6 6 0 0 1 10.500 6L77 46" />
      <path d="M22 46h76v9H22z" />
      <path d="M28 55c0 20 8 34 21 39h22c13-5 21-19 21-39" />
      <path d="M49 94h22l5 11H44z" />
      <path {...A} d="M60 86c-9-6-9-15 0-23 9 8 9 17 0 23zM60 86V73" />
    </>
  ),
  // a stethoscope
  "er-physician": (
    <>
      <path d="M36 17h-5a5 5 0 0 0-5 5v18c0 14 9 24 20 24s20-10 20-24V22a5 5 0 0 0-5-5h-5" />
      <path d="M36 12v10M56 12v10" />
      <path d="M46 64v15c0 16 10 26 24 26s24-10 24-26V67" />
      <circle cx="94" cy="54" r="13" />
      <circle {...A} cx="94" cy="54" r="6" />
    </>
  ),
  // a microscope
  "lab-tech": (
    <>
      <g transform="rotate(25 58 42)">
        <path d="M49 21h18v38H49zM52 11h12v10H52zM53 59h10v10H53z" />
      </g>
      <path d="M72 50c16 3 23 17 19 30-2 8-7 13-14 16" />
      <path {...A} d="M26 79h64" />
      <path d="M38 105c0-6 4-9 10-9h36c6 0 10 3 10 9zM24 105h76" />
    </>
  ),
  // the bell on the front desk
  admissions: (
    <>
      <path d="M27 84c0-19 14-33 33-33s33 14 33 33z" />
      <path d="M20 84h80v11H20zM60 51v-8M53 43h14" />
      <path {...A} d="M60 32V19M37 40l-8-10M83 40l8-10" />
      <path d="M38 77c1-8 6-13 13-16" />
    </>
  ),
  // a newborn, wrapped
  midwife: (
    <>
      <path d="M60 13c-17 0-28 12-28 28 0 9-5 15-5 27 0 23 15 39 33 39s33-16 33-39c0-12-5-18-5-27 0-16-11-28-28-28z" />
      <circle cx="60" cy="41" r="18" />
      <path d="M50 41c1.500 2.500 5 2.500 6.500 0M63.500 41c1.500 2.500 5 2.500 6.500 0M56.500 49.500c2 2 5 2 7 0M58 23c0 6 7 6 6 1" />
      <path {...A} d="M28 63c20 3 45 14 54 32M92 63c-13 2-25 7-34 13" />
    </>
  ),
  // a monitor and a gear
  biomedical: (
    <>
      <path d="M71 80H22a5 5 0 0 1-5-5V25a5 5 0 0 1 5-5h76a5 5 0 0 1 5 5v36" />
      <path {...A} d="M26 50h15l6-15 11 29 7-20 4 6h25" />
      <path d="M52 80v16M36 96h30" />
      <circle cx="89" cy="87" r="14" />
      <circle cx="89" cy="87" r="5" />
      <path d="M89 73v-6M89 107v-6M75 87h-6M109 87h-6M79.100 77.100l-4.200-4.200M103.100 101.100l-4.200-4.200M79.100 96.900l-4.200 4.200M103.100 72.900l-4.200 4.200" />
    </>
  ),
  // a chest X-ray
  "radiology-tech": (
    <>
      <path d="M23 15h74v92H23zM48 9h24v11H48z" />
      <path {...A} d="M60 30v62" />
      <path d="M60 39c-8-6-20-3-22 7M60 39c8-6 20-3 22 7M60 52c-9-5-23-1-25 10M60 52c9-5 23-1 25 10M60 65c-9-4-22 0-24 11M60 65c9-4 22 0 24 11M60 78c-8-3-17 0-19 8M60 78c8-3 17 0 19 8" />
    </>
  ),
  // an application
  other: (
    <>
      <path d="M29 13h44l19 19v75H29zM73 13v19h19" />
      <circle cx="60" cy="48" r="9" />
      <path d="M43 77c0-10 7-15 17-15s17 5 17 15z" />
      <path {...A} d="M43 88h34M43 96h20" />
    </>
  ),
};

export const JobArt = ({ slug, className }: { slug: string; className?: string }) => (
  <svg className={className} viewBox="0 0 120 120" fill="none" stroke="var(--ink)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {JOB_ART[slug] ?? JOB_ART.other}
  </svg>
);
