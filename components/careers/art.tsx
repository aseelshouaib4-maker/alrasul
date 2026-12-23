/**
 * The Careers page's graphics: flat drawings in the manner of the departments'
 * services (components/departments/art.tsx), kept to one colour family, the
 * brand turquoise with ink. Each is drawn on a 120 grid. Decorative.
 */
const T = "var(--turquoise)";
const D = "var(--turquoise-deep)";
const K = "var(--ink)";
const L = "var(--tint)";
const W = "var(--white)";
/** Steel: the ink, thinned with white. */
const M = "color-mix(in srgb, var(--ink) 26%, var(--white))";
const M2 = "color-mix(in srgb, var(--ink) 42%, var(--white))";
const line = (stroke: string, strokeWidth: number) => ({ fill: "none", stroke, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

const ART = {
  // an open book under a graduation cap
  learn: (
    <>
      <path fill={K} d="M60 110c-14-10-32-11-52-6V70h104v34c-20-5-38-4-52 6z" />
      <path fill={T} d="M60 102C46 92 30 91 14 95V64c16-4 32-3 46 7z" />
      <path fill={D} d="M60 102c14-10 30-11 46-7V64c-16-4-32-3-46 7z" />
      <path {...line(W, 3)} d="M24 74c9-1 18 0 26 4M24 84c9-1 18 0 26 4M96 74c-9-1-18 0-26 4M96 84c-9-1-18 0-26 4" />
      <path fill={M2} d="M36 32h48v18c-6 7-14 10-24 10s-18-3-24-10z" />
      <path fill={K} opacity=".2" d="M60 32h24v18c-6 7-14 10-24 10z" />
      <path fill={K} d="m60 6 52 21-52 21L8 27z" />
      <path {...line(T, 3.6)} d="M60 27l38 8v17" />
      <path fill={T} d="M94 50h8l3 14H91z" />
    </>
  ),
  // two colleagues in scrubs
  team: (
    <>
      <path fill={D} d="M54 108V86c0-15 10-24 27-24s31 9 31 24v22z" />
      <path fill={K} d="M64 40V30c0-12 8-19 19-19s19 7 19 19v10z" />
      <path fill={L} d="M67 32c10 1 18-2 24-8 2 4 5 6 8 7v11c0 10-7 17-16 17s-16-7-16-17z" />
      <path fill={L} d="M76 54h14v10c-3 5-11 5-14 0z" />
      <path fill={T} d="M6 108V90c0-15 12-23 32-23s32 8 32 23v18z" />
      <path fill={K} d="M38 18c-15 0-23 10-23 25 0 11-2 18-5 25 8 9 48 9 56 0-3-7-5-14-5-25 0-15-8-25-23-25z" />
      <path fill={L} d="M38 28c9 0 14 6 14 15 0 10-6 18-14 18s-14-8-14-18c0-9 5-15 14-15z" />
      <path {...line(W, 3.4)} d="M24 75v7c0 8 6 12 13 12s13-4 13-12v-7" />
      <circle cx="37" cy="98" r="5" fill={W} />
      <path fill={W} d="M88 82h14v5H88z" />
    </>
  ),
  // steps up to a flag
  grow: (
    <>
      <path fill={T} d="M8 108V86h26V66h26V46h26V28h26v80z" />
      <path fill={D} d="M34 66h26v42H34zM86 28h26v80H86z" />
      <path fill={W} opacity=".9" d="M8 86h26v5H8zM34 66h26v5H34zM60 46h26v5H60zM86 28h26v5H86z" />
      <path {...line(K, 4.4)} d="M99 28V4" />
      <path fill={K} d="M97 3H70l7 8-7 8h27z" />
      <path {...line(M2, 4.4)} d="M12 66 46 32M30 31h17v17" />
    </>
  ),
  // a month with a clock on it
  plan: (
    <>
      <rect x="8" y="18" width="92" height="86" rx="7" fill={L} />
      <path fill={T} d="M15 18h78a7 7 0 0 1 7 7v18H8V25a7 7 0 0 1 7-7z" />
      <path fill={D} d="M54 18h39a7 7 0 0 1 7 7v18H54z" />
      <path {...line(K, 6)} d="M31 10v18M77 10v18" />
      <path fill={M} d="M20 54h13v10H20zM40 54h13v10H40zM60 54h13v10H60zM20 71h13v10H20zM20 88h13v10H20zM40 88h13v10H40z" />
      <path fill={T} d="M40 71h13v10H40z" />
      <circle cx="86" cy="84" r="27" fill={K} />
      <circle cx="86" cy="84" r="20" fill={W} />
      <path {...line(D, 4.4)} d="M86 71v13l9 6" />
    </>
  ),
  // an application on a clipboard, being filled in
  form: (
    <>
      <rect x="14" y="14" width="78" height="100" rx="7" fill={K} />
      <path fill={W} d="M22 24h62v82H22z" />
      <path fill={M2} d="M38 8h30a4 4 0 0 1 4 4v14H34V12a4 4 0 0 1 4-4z" />
      <path fill={T} d="M30 36h20v23H30z" />
      <path fill={W} d="M35 59v-5c0-4 2-6 5-6s5 2 5 6v5zM36.500 43.500a3.500 3.500 0 0 1 7 0 3.500 3.500 0 0 1-7 0z" />
      <path fill={M} d="M56 38h21v5H56zM56 48h21v5H56z" />
      <path {...line(D, 4)} d="m31 72 4 4 7-8M31 90l4 4 7-8" />
      <path fill={M} d="M49 70h28v5H49zM49 88h15v5H49z" />
      <path fill={T} d="m102 44 11 7-25 42-11-7z" />
      <path fill={D} d="m107.500 47.500 5.500 3.500-25 42-5.500-3.500z" />
      <path fill={K} d="m77 86 11 7-13 9zM105 39l11 7-3 5-11-7z" />
    </>
  ),
};
export type ArtName = keyof typeof ART;

export const Art = ({ name, className }: { name: ArtName; className?: string }) => (
  <svg className={className} viewBox="0 0 120 120" aria-hidden>
    {ART[name]}
  </svg>
);
