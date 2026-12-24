/**
 * The services' drawings: flat objects in two tones, lit from the left, in the
 * brand guide's colours only (red for the heart alone). Each is drawn on a
 * 120 grid and stands on its own, with no ground or frame. Decorative: the
 * service's name says what it is.
 */
const T = "var(--turquoise)";
const D = "var(--turquoise-deep)";
const G = "var(--green)";
/** The light second tone: green, thinned with white. */
const Y = "color-mix(in srgb, var(--green) 55%, var(--white))";
const K = "var(--ink)";
const L = "var(--tint)";
const W = "var(--white)";
/** Steel: the ink, thinned with white. */
const M = "color-mix(in srgb, var(--ink) 26%, var(--white))";
const M2 = "color-mix(in srgb, var(--ink) 42%, var(--white))";
/** The unlit side, laid over a shape. */
const shade = { fill: K, opacity: 0.13 };
const line = (stroke: string, strokeWidth: number) => ({ fill: "none", stroke, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" }) as const;

const ART = {
  monitor: (
    <>
      <path fill={M2} d="M54 84h12v14H54z" />
      <rect x="36" y="96" width="48" height="8" rx="4" fill={K} />
      <rect x="10" y="18" width="100" height="68" rx="7" fill={K} />
      <rect x="17" y="25" width="70" height="54" rx="3" fill={D} />
      <path fill={T} d="M20 25h34L34 79H20a3 3 0 0 1-3-3V28a3 3 0 0 1 3-3Z" opacity=".55" />
      <path {...line(W, 3.4)} d="M22 54h13l5-15 9 28 6-18 4 5h23" />
      <rect x="93" y="28" width="10" height="10" rx="2" fill={G} />
      <rect x="93" y="43" width="10" height="10" rx="2" fill={Y} />
      <rect x="93" y="58" width="10" height="10" rx="2" fill={W} />
    </>
  ),
  xray: (
    <>
      <rect x="22" y="14" width="76" height="94" rx="6" fill={K} />
      <path fill={W} opacity=".07" d="M60 14h32a6 6 0 0 1 6 6v82a6 6 0 0 1-6 6H60z" />
      <rect x="44" y="8" width="32" height="12" rx="3" fill={T} />
      <path fill={D} d="M60 8h13a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H60z" />
      <path {...line(L, 6)} d="M60 32v62" />
      <path
        {...line(L, 4.4)}
        d="M55 41c-13-5-22 0-24 12M55 54c-14-5-23 1-25 13M55 67c-13-4-21 2-22 13M55 80c-10-3-15 1-17 10M65 41c13-5 22 0 24 12M65 54c14-5 23 1 25 13M65 67c13-4 21 2 22 13M65 80c10-3 15 1 17 10"
      />
    </>
  ),
  bed: (
    <>
      <path {...line(M2, 4)} d="M96 74V16h-14" />
      <path fill={T} d="M75 16h14v20a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" />
      <path {...shade} d="M82 16h7v20a4 4 0 0 1-4 4h-3z" />
      <rect x="8" y="36" width="8" height="60" rx="3" fill={K} />
      <rect x="104" y="52" width="8" height="44" rx="3" fill={K} />
      <rect x="14" y="76" width="92" height="9" fill={M2} />
      <path fill={W} d="M14 62h92v14H14z" />
      <path fill={M} d="M14 70h92v6H14z" opacity=".6" />
      <rect x="18" y="50" width="26" height="13" rx="6" fill={Y} />
      <path fill={T} d="M46 52h52a8 8 0 0 1 8 8v16H46z" />
      <path fill={D} d="M46 68h60v8H46z" />
      <path fill={W} d="M46 52h9v24h-9z" opacity=".85" />
      <circle cx="12" cy="100" r="6" fill={M2} />
      <circle cx="108" cy="100" r="6" fill={M2} />
    </>
  ),
  teddy: (
    <>
      <circle cx="37" cy="24" r="13" fill={Y} />
      <circle cx="83" cy="24" r="13" fill={Y} />
      <circle cx="37" cy="24" r="6" fill={G} />
      <circle cx="83" cy="24" r="6" fill={G} />
      <ellipse cx="28" cy="76" rx="10" ry="16" fill={Y} transform="rotate(32 28 76)" />
      <ellipse cx="92" cy="76" rx="10" ry="16" fill={Y} transform="rotate(-32 92 76)" />
      <ellipse cx="60" cy="84" rx="28" ry="25" fill={Y} />
      <ellipse cx="60" cy="87" rx="16" ry="15" fill={W} opacity=".75" />
      <ellipse cx="39" cy="103" rx="14" ry="11" fill={Y} />
      <ellipse cx="81" cy="103" rx="14" ry="11" fill={Y} />
      <circle cx="39" cy="104" r="6" fill={G} />
      <circle cx="81" cy="104" r="6" fill={G} />
      <circle cx="60" cy="42" r="28" fill={Y} />
      <path {...shade} opacity=".08" d="M60 14a28 28 0 0 1 0 56zM60 70c15 1 28 7 28 18s-10 21-28 21z" />
      <ellipse cx="60" cy="51" rx="12" ry="10" fill={W} />
      <ellipse cx="60" cy="47" rx="4.6" ry="3.4" fill={K} />
      <path {...line(K, 2.2)} d="M60 50v3m-5 3c2 2 8 2 10 0" />
      <circle cx="48" cy="38" r="3" fill={K} />
      <circle cx="72" cy="38" r="3" fill={K} />
      <path fill={T} d="m60 74-14-7v13zm0 0 14-7v13z" />
      <circle cx="60" cy="74" r="4" fill={D} />
    </>
  ),
  stethoscope: (
    <>
      <path {...line(M2, 5)} d="M34 14h-7v20M68 14h7v20" />
      <path {...line(K, 7)} d="M27 32v8c0 17 10 28 24 28s24-11 24-28v-8M51 68v14c0 15 9 24 22 24s21-9 21-22V66" />
      <circle cx="36" cy="14" r="4.6" fill={K} />
      <circle cx="66" cy="14" r="4.6" fill={K} />
      <circle cx="94" cy="54" r="16" fill={T} />
      <path fill={D} d="M94 38a16 16 0 0 1 0 32z" />
      <circle cx="94" cy="54" r="8.6" fill={W} />
      <path {...shade} d="M94 45.400a8.600 8.600 0 0 1 0 17.200z" />
    </>
  ),
  eyelaser: (
    <>
      <path fill={W} d="M6 74q54-52 108 0-54 48-108 0Z" />
      <path {...shade} opacity=".08" d="M60 48q30 2 54 26-24 24-54 24z" />
      <circle cx="60" cy="73" r="21" fill={T} />
      <path fill={D} d="M60 52a21 21 0 0 1 0 42z" />
      <circle cx="60" cy="73" r="9.500" fill={K} />
      <path {...line(K, 5)} d="M6 74q54-52 108 0" />
      <path fill={M} d="m76 6 22-2 8 24-22 7z" />
      <path fill={M2} d="m87 5 11-1 8 24-11 3.500z" />
      <path fill={K} d="m80 34 18-6 1 9-14 5z" />
      <path {...line(G, 4.5)} d="M89 42 65 68" />
      <circle cx="64" cy="69" r="4" fill={Y} />
    </>
  ),
  eyescan: (
    <>
      <circle cx="46" cy="60" r="38" fill={W} />
      <path {...shade} opacity=".08" d="M46 22a38 38 0 0 1 0 76z" />
      <path {...line(D, 5)} d="M71 32a38 38 0 1 0 0 56" />
      <path {...line(T, 5)} d="M71 32c16 10 16 46 0 56" />
      <ellipse cx="68" cy="60" rx="7" ry="17" fill={T} />
      <path fill={D} d="M68 43c4 0 7 8 7 17s-3 17-7 17z" />
      <path {...line(Y, 5)} d="M10 62H2" />
      <path {...line(G, 3.6)} d="M52 48q-7 12 0 24M42 42q-10 18 0 36M32 36q-13 24 0 48" />
      <path fill={M} d="M90 48h20a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H90z" />
      <path {...shade} d="M90 60h26v6a6 6 0 0 1-6 6H90z" />
      <rect x="86" y="44" width="8" height="32" rx="4" fill={K} />
    </>
  ),
  retina: (
    <>
      <circle cx="60" cy="60" r="49" fill={K} />
      <circle cx="60" cy="60" r="42" fill={T} />
      <path fill={D} d="M60 18a42 42 0 0 1 0 84z" opacity=".75" />
      <circle cx="42" cy="62" r="9" fill={D} />
      <path {...line(W, 3.6)} d="M78 58C70 40 56 34 38 34M78 58c0-14 4-22 12-28M78 62c-8 18-22 24-40 24M78 62c0 14 4 20 12 26M62 40c-2-6-6-9-12-11M62 80c-2 6-6 9-12 11" />
      <circle cx="79" cy="60" r="9" fill={Y} />
    </>
  ),
  crib: (
    <>
      <path {...line(M2, 4)} d="M104 40V20q0-10-10-10H60v8" />
      <path {...line(K, 2)} d="M60 14 46 28M60 14v18M60 14l14 14" />
      <path fill={Y} d="m46 26 2 5 5 .5-4 3.500 1.500 5.500-4.500-3-4.500 3 1.500-5.500-4-3.500 5-.5z" />
      <circle cx="60" cy="37" r="5.500" fill={T} />
      <path fill={G} d="m74 26 2 5 5 .5-4 3.500 1.500 5.500-4.500-3-4.500 3 1.500-5.500-4-3.500 5-.5z" />
      <path fill={W} d="M16 72h88v18H16z" />
      <path fill={T} d="M50 68h54v22H50z" />
      <path fill={D} d="M50 82h54v8H50z" />
      <rect x="20" y="62" width="26" height="12" rx="6" fill={Y} />
      <path fill={M} d="M28 54h5v40h-5zM42 54h5v40h-5zM56 54h5v40h-5zM70 54h5v40h-5zM84 54h5v40h-5z" />
      <rect x="10" y="48" width="100" height="8" rx="3" fill={K} />
      <rect x="10" y="90" width="100" height="8" rx="3" fill={K} />
      <rect x="10" y="42" width="8" height="68" rx="3" fill={K} />
      <rect x="102" y="42" width="8" height="68" rx="3" fill={K} />
    </>
  ),
  blocks: (
    <>
      <rect x="35" y="12" width="46" height="46" rx="4" fill={Y} />
      <path {...shade} opacity=".09" d="M58 12h19a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H58z" />
      <path fill={W} d="m58 22 4 9 10 1-7.500 6.500 2.200 9.500-8.700-5-8.700 5 2.200-9.500L44 32l10-1z" />
      <rect x="10" y="60" width="46" height="46" rx="4" fill={T} />
      <path fill={D} d="M33 60h19a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H33z" />
      <circle cx="33" cy="83" r="12" fill={W} />
      <rect x="60" y="60" width="46" height="46" rx="4" fill={G} />
      <path {...shade} d="M83 60h19a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H83z" />
      <path fill={W} d="m83 70 14 25H69z" />
    </>
  ),
  calendar: (
    <>
      <rect x="16" y="20" width="88" height="86" rx="7" fill={W} />
      <path {...shade} opacity=".08" d="M60 20h37a7 7 0 0 1 7 7v72a7 7 0 0 1-7 7H60z" />
      <path fill={T} d="M23 20h74a7 7 0 0 1 7 7v17H16V27a7 7 0 0 1 7-7z" />
      <path fill={D} d="M60 20h37a7 7 0 0 1 7 7v17H60z" />
      <path {...line(K, 6)} d="M38 12v18M82 12v18" />
      <path fill={M} d="M28 54h12v10H28zM46 54h12v10H46zM64 54h12v10H64zM28 71h12v10H28zM28 88h12v10H28z" />
      <path fill={Y} d="M82 54h12v10H82z" />
      <circle cx="74" cy="86" r="17" fill={G} />
      <path {...line(W, 5)} d="m66 86 6 6 11-12" />
    </>
  ),
  feet: (
    <>
      <path fill={T} d="M50 48c8 10 5 21 1 30-3 8 0 14-3 21-3 8-15 9-20 1-5-9 0-16-3-27C22 61 14 55 19 44c5-12 23-9 31 4z" />
      <path fill={D} d="M50 48c8 10 5 21 1 30-3 8 0 14-3 21-2 4-6 7-10 7 2-22 4-46-4-69 6 1 12 5 16 11z" />
      <ellipse cx="17" cy="29" rx="7.500" ry="9" fill={T} transform="rotate(-14 17 29)" />
      <circle cx="30" cy="22" r="6" fill={T} />
      <circle cx="41" cy="24" r="5" fill={T} />
      <circle cx="50" cy="30" r="4.400" fill={T} />
      <circle cx="56" cy="38" r="3.800" fill={T} />
      <path fill={T} d="M72 58c-8 9-6 19-3 27 3 7 0 12 2 18 3 8 14 9 19 2 5-8 1-15 4-24 3-11 11-16 7-26-4-11-21-9-29 3z" />
      <path fill={D} d="M101 55c4 10-4 15-7 26-3 9 1 16-4 24-3 4-7 6-11 5 1-20 3-41 10-62 5 0 10 2 12 7z" />
      <ellipse cx="103" cy="40" rx="6.800" ry="8.400" fill={T} transform="rotate(14 103 40)" />
      <circle cx="91" cy="34" r="5.600" fill={T} />
      <circle cx="80.500" cy="36" r="4.700" fill={T} />
      <circle cx="72" cy="41.500" r="4.100" fill={T} />
      <circle cx="66" cy="49" r="3.600" fill={T} />
    </>
  ),
  incubator: (
    <>
      <path fill={W} d="M12 70V48a26 26 0 0 1 26-26h44a26 26 0 0 1 26 26v22z" />
      <path fill={T} opacity=".28" d="M12 70V48a26 26 0 0 1 26-26h44a26 26 0 0 1 26 26v22z" />
      <path {...line(D, 4)} d="M12 70V48a26 26 0 0 1 26-26h44a26 26 0 0 1 26 26v22" />
      <rect x="22" y="60" width="76" height="10" rx="4" fill={W} />
      <path fill={Y} d="M46 60c0-10 10-14 22-14s24 6 24 14z" />
      <path {...shade} opacity=".09" d="M68 46c12 0 24 6 24 14H68z" />
      <circle cx="37" cy="52" r="9" fill={M} />
      <path fill={G} d="M28 51a9 9 0 0 1 14-7l-10 15a9 9 0 0 1-4-8z" />
      <circle cx="60" cy="38" r="8" {...line(D, 3)} />
      <circle cx="84" cy="38" r="8" {...line(D, 3)} />
      <rect x="8" y="70" width="104" height="11" rx="3" fill={K} />
      <path fill={T} d="M22 81h76v17H22z" />
      <path fill={D} d="M60 81h38v17H60z" />
      <path fill={W} d="M30 87h20v4H30z" />
      <circle cx="30" cy="104" r="6" fill={M2} />
      <circle cx="90" cy="104" r="6" fill={M2} />
    </>
  ),
  ambulance: (
    <>
      <path fill={Y} d="M34 22h14a4 4 0 0 1 4 4v8H30v-8a4 4 0 0 1 4-4z" />
      <path fill={W} d="M10 34h66v52H4V40a6 6 0 0 1 6-6z" />
      <path fill={T} d="M76 46h18a6 6 0 0 1 5 2l15 19a6 6 0 0 1 2 4v11a4 4 0 0 1-4 4H76z" />
      <path fill={K} d="M83 53h10l11 15H83z" />
      <path fill={T} d="M4 66h72v9H4z" />
      <path fill={D} d="M4 75h72v11H4zM76 75h40v7a4 4 0 0 1-4 4H76z" />
      <path {...line(G, 5)} d="M40 41v18M32.200 45.500l15.600 9M47.800 45.500l-15.600 9" />
      <circle cx="28" cy="88" r="12" fill={K} />
      <circle cx="28" cy="88" r="5" fill={M} />
      <circle cx="92" cy="88" r="12" fill={K} />
      <circle cx="92" cy="88" r="5" fill={M} />
    </>
  ),
  drip: (
    <>
      <path {...line(M2, 5)} d="M88 108V12H50" />
      <path {...line(K, 6)} d="M72 108h32" />
      <path {...line(K, 3)} d="M50 12v8" />
      <rect x="28" y="20" width="44" height="50" rx="8" fill={W} />
      <path fill={T} d="M28 38h44v24a8 8 0 0 1-8 8H36a8 8 0 0 1-8-8z" />
      <path fill={D} d="M50 38h22v24a8 8 0 0 1-8 8H50z" />
      <path fill={W} d="M35 45h12v3.500H35zM35 53h8v3.500h-8z" />
      <rect x="44" y="70" width="12" height="16" rx="4" fill={L} />
      <path fill={T} d="M44 78h12v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z" />
      <path {...line(G, 4)} d="M50 86v8c0 9-6 14-14 14H16" />
    </>
  ),
  lamp: (
    <>
      <path {...line(M2, 7)} d="M104 8 86 30 60 30" />
      <circle cx="86" cy="30" r="7" fill={K} />
      <path fill={Y} opacity=".34" d="M22 62h76l14 48H8z" />
      <path fill={T} d="M14 60a46 28 0 0 1 92 0z" />
      <path fill={D} d="M60 32a46 28 0 0 1 46 28H60z" />
      <rect x="8" y="57" width="104" height="12" rx="6" fill={K} />
      <ellipse cx="28" cy="67" rx="9" ry="5" fill={Y} />
      <ellipse cx="60" cy="68" rx="9" ry="5" fill={Y} />
      <ellipse cx="92" cy="67" rx="9" ry="5" fill={Y} />
    </>
  ),
  liver: (
    <>
      <path fill={T} d="M8 56c0-22 22-34 46-30 22 4 40 2 54 8 6 3 6 10 2 15-10 12-26 13-36 24-9 11-20 26-38 27C18 101 8 78 8 56z" />
      <path fill={D} d="M108 34c6 3 6 10 2 15-10 12-26 13-36 24-9 11-20 26-38 27-9 0-16-5-20-12 34 2 40-24 56-36 10-8 24-10 36-18z" />
      <path {...line(W, 3.6)} d="M62 28c-3 12-2 22 4 33" />
      <path fill={W} opacity=".4" d="M20 50c3-10 12-15 22-15 4 0 5 5 1 6-8 1-13 4-16 11-2 4-8 3-7-2z" />
      <path fill={G} d="M62 72c7 2 10 8 8 16-1 7-6 12-12 10s-7-9-4-15c2-5 4-8 8-11z" />
      <path {...shade} d="M62 72c7 2 10 8 8 16-1 7-6 12-12 10z" />
      <path {...line(G, 4)} d="M63 73c4-5 9-7 14-6" />
    </>
  ),
  pancreas: (
    <>
      <path {...line(T, 17)} d="M56 20H36c-11 0-17 7-17 18v32c0 14 8 24 22 24h22" />
      <path {...line(D, 5)} opacity=".8" d="M56 26H38c-9 0-13 5-13 13v30c0 11 6 19 17 19h21" />
      <path fill={Y} d="M30 58c0-14 12-21 25-17 8 3 14 5 24 1 12-5 24-4 31 3 5 6 1 13-7 14-15 2-26 8-36 16-9 7-20 8-28 2-6-4-9-11-9-19z" />
      <path {...shade} opacity=".09" d="M110 45c5 6 1 13-7 14-15 2-26 8-36 16-9 7-20 8-28 2 24 0 30-22 71-32z" />
      <path {...line(G, 4)} d="M36 62c18 4 34-10 64-12M58 58l-6-9M74 52l-3-6M66 56l5 8" />
    </>
  ),
  scalpel: (
    <g transform="rotate(42 60 60)">
      <path fill={M} d="M51 42V16C51 4 60-4 69-8v50z" />
      <path fill={M2} d="M60 42V-1.500C63-4.500 66-6.500 69-8v50z" />
      <rect x="49" y="40" width="22" height="12" rx="3" fill={K} />
      <path fill={T} d="M50 52h20v64a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z" />
      <path fill={D} d="M60 52h10v64a8 8 0 0 1-8 8h-2z" />
      <path {...line(W, 3)} d="M54 62h12M54 70h12M54 78h12" />
    </g>
  ),
  heart: (
    <>
      <path {...line(T, 12)} d="M42 44V24" />
      <path {...line(D, 9)} d="M76 38c8-2 14-6 20-12" />
      <path {...line("var(--red)", 13)} d="M56 46V28c0-9 6-15 14-15s14 6 14 15v6" />
      <path {...line("var(--red)", 7)} d="M64 14V6M77 15l4-8" />
      <path fill="var(--red)" d="M40 38c10-4 18 0 24 4 12-8 30-4 34 12 5 20-12 46-34 58-4 2-8 1-11-2C36 96 22 80 21 62c-1-12 7-20 19-24z" />
      <path fill={K} opacity=".17" d="M98 54c5 20-12 46-34 58-4 2-8 1-11-2 26-12 38-34 35-69 5 3 9 7 10 13z" />
      <path {...line(W, 3)} opacity=".9" d="M64 44c-4 14-2 26 2 38M65 64c8 2 14 8 16 14M63 58c-9 2-15 8-18 16" />
    </>
  ),
  scanner: (
    <>
      <rect x="12" y="10" width="96" height="86" rx="20" fill={W} />
      <path {...shade} opacity=".1" d="M60 10h28a20 20 0 0 1 20 20v46a20 20 0 0 1-20 20H60z" />
      <circle cx="60" cy="48" r="30" fill={T} />
      <path fill={D} d="M60 18a30 30 0 0 1 0 60z" />
      <circle cx="60" cy="48" r="22" fill={K} />
      <path fill={G} d="M88 18h10v5H88z" />
      <path fill={Y} d="M88 27h10v5H88z" />
      <path fill={M} d="M46 58h28l9 34H37z" />
      <path {...shade} d="M60 58h14l9 34H60z" />
      <rect x="49" y="50" width="22" height="9" rx="4.500" fill={Y} />
      <path fill={K} d="M33 90h54v8a4 4 0 0 1-4 4H37a4 4 0 0 1-4-4z" />
      <path fill={M2} d="M46 102h28v8H46z" />
    </>
  ),
  probe: (
    <>
      <path fill={K} d="M44 44 10 96q50 26 100 0L76 44z" />
      <path {...line(D, 3)} d="M37 62q23 9 46 0M28 78q32 13 64 0" />
      <path fill={T} d="M50 78c0-9 7-15 15-13 9 2 13 11 8 18-6 8-23 6-23-5z" />
      <circle cx="59" cy="76" r="4" fill={W} />
      <path fill={M} d="M50 2h20v22H50z" />
      <path fill={M2} d="M60 2h10v22H60z" />
      <path fill={W} d="M46 20h28a4 4 0 0 1 4 4l4 16H38l4-16a4 4 0 0 1 4-4z" />
      <path {...shade} d="M60 20h14a4 4 0 0 1 4 4l4 16H60z" />
      <rect x="36" y="38" width="48" height="9" rx="4.500" fill={T} />
      <path fill={D} d="M60 38h19.500a4.500 4.500 0 0 1 0 9H60z" />
    </>
  ),
  carm: (
    <>
      <path {...line(T, 12)} d="M76 18H60a40 40 0 0 0 0 80h16" />
      <path {...line(D, 4)} opacity=".9" d="M76 21H60a37 37 0 0 0-37 37" />
      <path fill={Y} opacity=".36" d="M74 34h24l8 44H66z" />
      <rect x="68" y="8" width="36" height="26" rx="5" fill={K} />
      <path fill={M2} d="M74 82h24l6 22a4 4 0 0 1-4 4H72a4 4 0 0 1-4-4z" />
      <path fill={M} d="M74 82h12v26H72a4 4 0 0 1-4-4z" />
      <rect x="44" y="56" width="72" height="9" rx="4.500" fill={K} />
      <rect x="70" y="47" width="32" height="10" rx="5" fill={G} />
      <circle cx="20" cy="58" r="9" fill={K} />
    </>
  ),
  tubes: (
    <>
      {(
        [
          [18, T, 40],
          [49, Y, 54],
          [80, G, 32],
        ] as const
      ).map(([x, c, y]) => (
        <g key={x}>
          <path fill={W} d={`M${x} 14h22v76a11 11 0 0 1-22 0z`} />
          <path fill={c} d={`M${x} ${y}h22v${90 - y}a11 11 0 0 1-22 0z`} />
          <path {...shade} d={`M${x + 11} 14h11v76a11 11 0 0 1-11 11z`} />
          <rect x={x - 3} y="10" width="28" height="8" rx="3" fill={K} />
          <path {...line(W, 2.6)} opacity=".8" d={`M${x + 5.5} ${y + 8}v18`} />
        </g>
      ))}
      <rect x="6" y="62" width="108" height="11" rx="3" fill={M2} />
      <rect x="6" y="100" width="108" height="10" rx="3" fill={K} />
      <path fill={M2} d="M6 66h7v40H6zM107 66h7v40h-7z" />
    </>
  ),
  microscope: (
    <>
      <path fill={K} d="M18 100h84a4 4 0 0 1 4 4v6H14v-6a4 4 0 0 1 4-4z" />
      <path {...line(T, 13)} d="M66 32c24 4 34 22 28 42-3 11-11 19-22 22" />
      <path {...line(D, 4)} d="M70 36c20 5 27 20 21 38-3 9-9 15-18 18" />
      <rect x="22" y="78" width="50" height="8" rx="3" fill={K} />
      <rect x="34" y="73" width="22" height="5" rx="1.500" fill={G} />
      <path fill={M2} d="M42 86h10v14H42z" />
      <g transform="rotate(-24 54 40)">
        <rect x="42" y="16" width="24" height="42" rx="4" fill={W} />
        <path {...shade} d="M54 16h8a4 4 0 0 1 4 4v34a4 4 0 0 1-4 4h-8z" />
        <rect x="46" y="4" width="16" height="13" rx="3" fill={K} />
        <path fill={M2} d="M47 58h14v12H47z" />
        <path fill={Y} d="M42 28h24v7H42z" />
      </g>
    </>
  ),
  stomach: (
    <>
      <path fill={T} d="M52 6h16v24c0 5 4 7 10 6 20-3 34 12 32 34-2 24-20 40-44 40-13 0-18-7-28-7-7 0-9 4-9 9H12c0-18 9-28 24-28 12 0 18 5 26 0 7-5 6-14-2-22-6-6-8-14-8-24z" />
      <path fill={D} d="M110 70c-2 24-20 40-44 40-13 0-18-7-28-7-7 0-9 4-9 9h-8c1-12 6-18 17-18 14 0 22 6 34 2 20-6 30-26 24-56 9 6 15 16 14 30z" />
      <path {...line(K, 6)} d="M60 0v32c0 12 12 14 20 22 7 8 6 16 0 22" />
      <path fill={Y} d="m74 72 11 6-9 14c-6 2-11-1-11-7z" />
      <path {...line(W, 3)} opacity=".6" d="M94 56c3 6 3 14 0 21" />
    </>
  ),
  brain: (
    <>
      <path fill={G} d="M62 78h18l4 30H70z" />
      <path {...shade} d="M72 78h8l4 30h-7z" />
      <path fill={D} d="M74 74c10-8 30-6 34 4 3 9-8 17-20 16-10-1-18-11-14-20z" />
      <path {...line(T, 2.6)} d="M82 78c8-2 14-1 20 3M82 86c6-1 11 0 15 3" />
      <path fill={T} d="M30 32c4-12 18-18 29-14 10-7 26-4 32 6 12 2 20 13 18 24 5 10 0 21-11 24-9 4-18 2-24 2-6 8-18 10-27 6-10 4-22 0-26-9C10 68 5 57 10 48c0-9 9-16 20-16z" />
      <path fill={D} opacity=".55" d="M91 24c12 2 20 13 18 24 5 10 0 21-11 24-9 4-18 2-24 2-6 8-18 10-27 6 30-4 48-22 44-56z" />
      <path
        {...line(W, 3.4)}
        d="M30 32c-2 8 3 14 11 14M59 18c-6 6-6 14 0 19M47 80c-4-8 0-16 9-18M74 74c-4-8-1-14 6-17M22 60c6-4 12-3 16 2M66 48c8-4 16-1 18 6M91 24c-8 1-12 6-12 12M98 72c1-6-1-10-6-13"
      />
    </>
  ),
  leads: (
    <>
      <rect x="28" y="8" width="64" height="50" rx="7" fill={K} />
      <rect x="35" y="15" width="50" height="28" rx="3" fill={D} />
      <path {...line(Y, 3)} d="M39 30h8l3-8 5 15 4-11 4 8 3-4h14" />
      <path fill={G} d="M37 48h10v5H37z" />
      <path fill={W} d="M52 48h10v5H52z" />
      <path {...line(M2, 4)} d="M46 58c0 16-22 12-22 30M60 58v28M74 58c0 16 22 12 22 30" />
      {[24, 60, 96].map((x) => (
        <g key={x}>
          <circle cx={x} cy="96" r="15" fill={T} />
          <path fill={D} d={`M${x} 81a15 15 0 0 1 0 30z`} />
          <circle cx={x} cy="96" r="6" fill={W} />
        </g>
      ))}
    </>
  ),
  lungs: (
    <>
      <path fill={T} d="M50 40c-4-10-13-13-20-5C16 51 7 76 9 98c1 11 12 13 21 8 7-4 16-4 20-13z" />
      <path fill={D} d="M70 40c4-10 13-13 20-5 14 16 23 41 21 63-1 11-12 13-21 8-7-4-16-4-20-13z" />
      <path {...line(G, 9)} d="M60 8v32" />
      <path {...line(G, 6)} d="M60 40 40 56M60 40l20 16" />
      <path {...line(W, 3.6)} d="M40 56 28 70M40 56l-2 24M80 56l12 14M80 56l2 24M28 70l-6 16M92 70l6 16" />
      <path {...line(W, 2.4)} d="M57 14h6M57 21h6M57 28h6" />
    </>
  ),
  jug: (
    <>
      <path {...line(M2, 7)} d="M92 40h8c7 0 10 5 9 12l-3 18c-1 7-6 10-13 10h-5" />
      <path fill={W} d="M12 16h84l-8 86a7 7 0 0 1-7 6H31a7 7 0 0 1-7-6z" />
      <path fill={Y} d="M16.500 56h75.800L88 102a7 7 0 0 1-7 6H31a7 7 0 0 1-7-6z" />
      <path {...shade} opacity=".09" d="M56 16h40l-8 86a7 7 0 0 1-7 6H56z" />
      <path fill={K} d="M8 10h92v9H12z" />
      <path {...line(K, 3.4)} d="M34 38h16M35 52h10M36 66h16M37 80h10M38 94h16" />
    </>
  ),
  strip: (
    <>
      <g transform="rotate(-14 40 60)">
        <rect x="24" y="8" width="34" height="100" rx="4" fill={W} />
        <path {...shade} opacity=".09" d="M41 8h13a4 4 0 0 1 4 4v92a4 4 0 0 1-4 4H41z" />
        <path fill={Y} d="M30 15h22v14H30z" />
        <path fill={G} d="M30 33h22v14H30z" />
        <path fill={T} d="M30 51h22v14H30z" />
        <path fill={D} d="M30 69h22v14H30z" />
        <path fill={K} d="M30 87h22v14H30z" />
      </g>
      <path fill={T} d="M86 46c12 16 20 26 20 38a20 20 0 0 1-40 0c0-12 8-22 20-38z" />
      <path fill={D} d="M86 46c12 16 20 26 20 38a20 20 0 0 1-20 20z" />
      <path {...line(W, 4)} d="M74 85a12 12 0 0 0 8 11" />
    </>
  ),
  gauge: (
    <>
      <path fill={M2} d="M50 90h20v12H50z" />
      <path {...line(G, 7)} d="M60 100v4c0 6-5 8-11 8H14" />
      <circle cx="60" cy="50" r="46" fill={K} />
      <circle cx="60" cy="50" r="37" fill={W} />
      <path {...shade} opacity=".08" d="M60 13a37 37 0 0 1 0 74z" />
      <path {...line(T, 8)} strokeLinecap="butt" d="M37 69a29 29 0 0 1 8-44" />
      <path {...line(G, 8)} strokeLinecap="butt" d="M46 24.500a29 29 0 0 1 28 0" />
      <path {...line(Y, 8)} strokeLinecap="butt" d="M75 25a29 29 0 0 1 8 44" />
      <path {...line(K, 4.6)} d="M60 52 76 36" />
      <circle cx="60" cy="52" r="6.500" fill={K} />
      <path fill={M} d="M50 68h20v7H50z" />
    </>
  ),
  dialysis: (
    <>
      <rect x="22" y="8" width="62" height="88" rx="8" fill={W} />
      <path {...shade} opacity=".1" d="M53 8h23a8 8 0 0 1 8 8v72a8 8 0 0 1-8 8H53z" />
      <rect x="30" y="15" width="46" height="26" rx="3" fill={K} />
      <path {...line(G, 3)} d="M35 29h8l3-7 5 13 4-9 3 3h13" />
      {[41, 65].map((x) => (
        <g key={x}>
          <circle cx={x} cy="57" r="10" fill={T} />
          <path fill={D} d={`M${x} 47a10 10 0 0 1 0 20z`} />
          <circle cx={x} cy="57" r="3.500" fill={W} />
        </g>
      ))}
      <path {...line(Y, 4.5)} d="M41 67v8c0 6 4 8 12 8h38c8 0 12-4 12-12V40" />
      <rect x="95" y="16" width="16" height="50" rx="5" fill={G} />
      <path {...shade} d="M103 16h3a5 5 0 0 1 5 5v40a5 5 0 0 1-5 5h-3z" />
      <path fill={K} d="M95 24h16v5H95zM95 53h16v5H95z" />
      <path fill={K} d="M16 96h74v8H16z" />
      <circle cx="26" cy="108" r="5.500" fill={M2} />
      <circle cx="80" cy="108" r="5.500" fill={M2} />
    </>
  ),
  kidneys: (
    <>
      <path {...line(Y, 7)} d="M47 58c8 4 8 16 8 50M73 58c-8 4-8 16-8 50" />
      <path fill={T} d="M46 30C40 10 14 10 9 36c-5 27 10 56 28 54 12-2 13-16 7-24-5-7-5-13 0-19 3-5 4-11 2-17z" />
      <path fill={D} d="M46 30c2 6 1 12-2 17-5 6-5 12 0 19 6 8 5 22-7 24-5 1-10-1-14-5 8-10 4-20 2-32-2-13 2-25 9-37 6 2 10 7 12 14z" />
      <path fill={T} d="M74 30c6-20 32-20 37 6 5 27-10 56-28 54-12-2-13-16-7-24 5-7 5-13 0-19-3-5-4-11-2-17z" />
      <path fill={D} d="M111 36c5 27-10 56-28 54-7-1-10-6-11-12 16 2 24-10 24-28 0-13-2-24-6-34 10 1 18 7 21 20z" />
      <path {...line(W, 3)} opacity=".7" d="M17 40c1-8 5-13 11-15M83 26c5-1 10 1 13 5" />
    </>
  ),
  wheelchair: (
    <>
      <path {...line(K, 7)} d="M24 14h12l8 48h36l14 34h12" />
      <path fill={T} d="M38 20h12l5 34h-11z" />
      <path fill={D} d="M44 54h38a4 4 0 0 1 4 4v8H46z" />
      <path {...line(M2, 6)} d="M50 40h28" />
      <circle cx="50" cy="80" r="27" {...line(K, 6)} />
      <circle cx="50" cy="80" r="20" fill={W} opacity=".7" />
      <path {...line(M2, 2.6)} d="M50 60v40M30 80h40M36 66l28 28M64 66 36 94" />
      <circle cx="50" cy="80" r="6" fill={G} />
      <circle cx="93" cy="102" r="8" fill={M2} />
      <circle cx="93" cy="102" r="3" fill={W} />
    </>
  ),
  dumbbell: (
    <g transform="rotate(-32 60 60)">
      <rect x="28" y="54" width="64" height="12" fill={M} />
      <path fill={M2} d="M28 60h64v6H28z" />
      <path {...line(K, 2.6)} d="M48 55v10M54 55v10M60 55v10M66 55v10M72 55v10" />
      <rect x="6" y="38" width="13" height="44" rx="5" fill={G} />
      <rect x="101" y="38" width="13" height="44" rx="5" fill={G} />
      <rect x="19" y="28" width="17" height="64" rx="6" fill={T} />
      <rect x="84" y="28" width="17" height="64" rx="6" fill={T} />
      <path fill={D} d="M19 60h17v26a6 6 0 0 1-6 6h-5a6 6 0 0 1-6-6zM84 60h17v26a6 6 0 0 1-6 6h-5a6 6 0 0 1-6-6z" />
      <path {...shade} d="M6 60h13v17a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5zM101 60h13v17a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5z" />
    </g>
  ),
  armchair: (
    <>
      <path {...line(K, 7)} d="M28 98v10M92 98v10" />
      <path fill={T} d="M26 58V32a18 18 0 0 1 18-18h32a18 18 0 0 1 18 18v26z" />
      <path fill={D} d="M60 14h16a18 18 0 0 1 18 18v26H60z" />
      <rect x="28" y="62" width="64" height="20" rx="6" fill={W} />
      <path {...shade} opacity=".1" d="M60 62h26a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H60z" />
      <path fill={T} d="M8 58a12 12 0 0 1 24 0v22h56V58a12 12 0 0 1 24 0v36a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" />
      <path fill={D} d="M60 80h28V58a12 12 0 0 1 24 0v36a6 6 0 0 1-6 6H60z" />
      <rect x="42" y="36" width="28" height="26" rx="6" fill={Y} transform="rotate(-10 56 49)" />
    </>
  ),
} as const;

export type ArtName = keyof typeof ART;

export const Art = ({ name, className }: { name: ArtName; className?: string }) => (
  <svg className={className} viewBox="0 0 120 120" aria-hidden>
    {ART[name]}
  </svg>
);
