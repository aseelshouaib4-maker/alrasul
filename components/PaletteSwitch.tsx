"use client";

import { useEffect, useState } from "react";
import { useSite } from "./SiteContext";

/**
 * Review switches, fixed in the corner, for comparing two looks on the live
 * page. Each sets a data attribute on <html> that globals.css reads, and is
 * remembered on this device; app/[locale]/layout.tsx applies them before paint.
 *  - Colours: the brand guide's (turquoise, green, yellow, navy) or the earlier
 *    teal and green, which puts green where the yellow is and deep teal where
 *    the navy is (data-palette="alt").
 *  - Button outline: the buttons' darker rim on or off (data-rim="off").
 */
const SWITCHES = [
  { key: "rah-palette", attr: "palette", on: "alt" },
  { key: "rah-rim", attr: "rim", on: "off" },
] as const;

export default function PaletteSwitch() {
  const { t } = useSite();
  const p = t.palette;
  const [state, setState] = useState([false, false]);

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
    { label: p.rim, off: p.rimOn, on: p.rimOff },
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
