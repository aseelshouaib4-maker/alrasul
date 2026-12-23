"use client";

import { useEffect, useState } from "react";
import { useSite } from "./SiteContext";

/**
 * Review switch, fixed in the corner, for comparing the colours on the live
 * page: the brand guide's (turquoise, green, yellow, navy) or the earlier teal
 * and green, which puts green where the yellow is, green on the section labels
 * and Find care's frame, and deep teal on the nav underline
 * (data-palette="alt"). Remembered on this device; app/[locale]/layout.tsx
 * applies it before paint. (The button-outline switch was retired once the
 * client chose no outline.)
 */
const SWITCHES = [
  { key: "rah-palette", attr: "palette", on: "alt" },
] as const;

export default function PaletteSwitch() {
  const { t } = useSite();
  const p = t.palette;
  const [state, setState] = useState([false]);

  useEffect(() => {
    const d = document.documentElement.dataset;
    setState(SWITCHES.map((s) => d[s.attr] === s.on));
  }, []);

  const flip = (i: number) => {
    const s = SWITCHES[i];
    const next = !state[i];
    setState((st) => st.map((v, k) => (k === i ? next : v)));
    const d = document.documentElement.dataset;
    if (next) d[s.attr] = s.on;
    else delete d[s.attr];
    try {
      localStorage.setItem(s.key, next ? s.on : "");
    } catch {}
  };

  const rows = [
    { label: p.label, off: p.guide, on: p.alt },
  ];
  return (
    <div className="palette">
      {rows.map((r, i) => (
        <div className="palette__row" role="group" aria-label={r.label} key={r.label}>
          <span className={`palette__opt${state[i] ? "" : " is-on"}`} aria-hidden>
            {r.off}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={state[i]}
            aria-label={r.on}
            className={`palette__switch palette__switch--${SWITCHES[i].attr}`}
            onClick={() => flip(i)}
          >
            <span className="palette__thumb" />
          </button>
          <span className={`palette__opt${state[i] ? " is-on" : ""}`} aria-hidden>
            {r.on}
          </span>
        </div>
      ))}
    </div>
  );
}
