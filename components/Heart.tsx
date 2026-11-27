"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Arrow, Eyebrow, Lines } from "./ui";

const W = 1600;
const H = 300;
const BASE = 160;

/** Builds an ECG trace: flat line, P wave, QRS spike, T wave, repeated. */
function ecgPath(beats = 4) {
  let d = `M0 ${BASE}`;
  const gap = W / beats;
  for (let b = 0; b < beats; b++) {
    const x = b * gap + gap * 0.28;
    d += ` L${x} ${BASE}`;
    d += ` Q${x + 18} ${BASE - 26} ${x + 36} ${BASE}`; // P
    d += ` L${x + 58} ${BASE}`;
    d += ` L${x + 66} ${BASE + 18}`; // Q
    d += ` L${x + 82} ${BASE - 128}`; // R
    d += ` L${x + 98} ${BASE + 44}`; // S
    d += ` L${x + 110} ${BASE}`;
    d += ` L${x + 150} ${BASE}`;
    d += ` Q${x + 182} ${BASE - 44} ${x + 214} ${BASE}`; // T
  }
  return `${d} L${W} ${BASE}`;
}
const D = ecgPath();

export default function Heart() {
  const { t, rtl } = useSite();
  const h = t.heart;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const path = root.current!.querySelector<SVGPathElement>(".heart__trace")!;
        const dot = root.current!.querySelector<SVGCircleElement>(".heart__dot")!;
        const bpm = root.current!.querySelector<HTMLElement>(".heart__bpm-num")!;
        const len = path.getTotalLength();
        const state = { p: 0 };
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });

        const draw = () => {
          gsap.set(path, { strokeDashoffset: len * (1 - state.p) });
          const pt = path.getPointAtLength(len * state.p);
          dot.setAttribute("cx", String(pt.x));
          dot.setAttribute("cy", String(pt.y));
          bpm.textContent = String(Math.round(72 * state.p)).padStart(2, "0");
        };

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: ".heart__stage",
              start: "top top",
              end: "+=160%",
              pin: true,
              scrub: 0.5,
              anticipatePin: 1,
            },
          })
          .to(state, { p: 1, duration: 1, onUpdate: draw }, 0)
          .from(".heart__fact", { autoAlpha: 0, y: 30, stagger: 0.12, duration: 0.25, ease: "power2.out" }, 0.25)
          .from(".heart__cta", { autoAlpha: 0, y: 30, duration: 0.2 }, 0.7);
      });
    },
    { scope: root, dependencies: [rtl] },
  );

  return (
    <section className="heart tone-paper" id="heart" ref={root}>
      <div className="heart__stage">
        <div className="heart__glow" aria-hidden />
        <div className="heart__top">
          <div>
            <Eyebrow index="03">{h.eyebrow}</Eyebrow>
            <Lines lines={h.lines} className="h2" />
          </div>
          <p className="heart__text" data-reveal="">
            {h.text}
          </p>
        </div>

        <div className="heart__ecg" aria-hidden>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
            <path d={D} className="heart__ghost" />
            <path d={D} className="heart__trace" />
            <circle className="heart__dot" r="7" cx="0" cy={BASE} />
          </svg>
        </div>

        <div className="heart__bottom">
          <p className="heart__bpm">
            <span className="heart__bpm-num">72</span>
            <span>{h.bpm}</span>
          </p>
          <ul className="heart__facts">
            {h.facts.map((f, i) => (
              <li className="heart__fact" key={f}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {f}
              </li>
            ))}
          </ul>
          <a href="#" className="pill pill--glow heart__cta">
            {h.cta} <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
