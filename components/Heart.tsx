"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines } from "./ui";

const W = 1600;
const H = 300;
const BASE = 170;
const BEATS = 4;
const TIP = 70; // length of the lit head of the trace, in path units

/** Builds an ECG trace: flat line, P wave, QRS spike, T wave, repeated. Every beat has the same length. */
function ecgPath(beats = BEATS) {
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
const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

/**
 * Heart Center. It opens on its name, over a textured red field. The first
 * scroll opens the section from the heart mark. After that, each scroll draws
 * one more heartbeat, then stops while the figure counts to the next statistic
 * and its name rolls in. Nothing is tied to scroll speed.
 */
export default function Heart() {
  const { t, rtl, scrollTo } = useSite();
  const h = t.heart;
  const n = h.stats.length;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const stage = q<HTMLElement>(".heart__stage")[0];
        const body = q<HTMLElement>(".heart__body")[0];
        const mark = q<HTMLElement>(".heart__mark")[0];
        const trace = q<SVGPathElement>(".heart__trace")[0];
        const tip = q<SVGPathElement>(".heart__tip")[0];
        const num = q<HTMLElement>(".heart__num-value")[0];
        const labels = q<HTMLElement>(".heart__label .mask__in");
        const fills = q<HTMLElement>(".heart__seg-fill");
        const cta = q<HTMLElement>(".heart__bottom .cta")[0];
        const len = trace.getTotalLength();
        const ecg = { p: 0 };
        const count = { v: 0 };
        let shown = -1;
        let iris: gsap.core.Timeline | null = null;

        const drawEcg = () => {
          const at = len * ecg.p;
          trace.style.strokeDashoffset = String(len - at);
          tip.style.strokeDashoffset = String(TIP - at);
          tip.style.opacity = at > 2 ? "1" : "0";
        };
        gsap.set(trace, { strokeDasharray: len });
        gsap.set(tip, { strokeDasharray: `${TIP} ${len + TIP}` });
        gsap.set(labels, { yPercent: 110 });
        gsap.set(fills, { scaleY: 0 });
        drawEcg();
        num.textContent = "0";

        /** One heartbeat, then the figure and its name. */
        const stat = (k: number, delay = 0) => {
          const up = k > shown;
          gsap.to(ecg, { p: (k + 1) / n, duration: 1.3, delay, ease: "power2.inOut", onUpdate: drawEcg, overwrite: true });
          gsap.to(count, {
            v: h.stats[k].value,
            duration: 1.3,
            delay: delay + 0.55,
            ease: "power3.out",
            overwrite: true,
            onUpdate: () => (num.textContent = fmt(count.v)),
          });
          labels.forEach((l, i) => {
            if (i === k) gsap.fromTo(l, { yPercent: up ? 110 : -110 }, { yPercent: 0, duration: 0.9, delay: delay + 0.55, ease: "expo.out", overwrite: true });
            else if (i === shown) gsap.to(l, { yPercent: up ? -110 : 110, duration: 0.45, delay, ease: "power3.in", overwrite: true });
            else gsap.set(l, { yPercent: 110 });
          });
          fills.forEach((f, i) => gsap.to(f, { scaleY: i <= k ? 1 : 0, duration: 0.8, delay, ease: "expo.out", overwrite: true }));
          shown = k;
        };

        const open = () => {
          // Open from wherever the heart mark is right now.
          const s = stage.getBoundingClientRect();
          const m = mark.getBoundingClientRect();
          const x = m.left + m.width / 2 - s.left;
          const y = m.top + m.height / 2 - s.top;
          const r = Math.ceil(Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y))) + 8;
          iris?.kill();
          iris = gsap
            .timeline()
            .set(body, { visibility: "visible" })
            .to(mark, { scale: 1.25, duration: 0.25, ease: "power2.out" }, 0)
            .fromTo(body, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)`, duration: 1.15, ease: "expo.inOut" }, 0.08)
            .fromTo(q(".heart__top .bl__bar"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out" }, 0.7)
            .fromTo(q(".heart__top .bl__text"), { xPercent: rtl ? 105 : -105 }, { xPercent: 0, duration: 0.8, ease: "expo.out" }, 0.8)
            .fromTo(q(".heart__top .mask__in"), { yPercent: 112 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, 0.8)
            .fromTo(q(".heart__text"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out" }, 0.95)
            .fromTo(q(".heart__num, .heart__per"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.95)
            .call(() => cta.classList.add("is-in"), [], 1.2);
        };
        const close = () => {
          iris?.timeScale(2).reverse();
          gsap.set(mark, { scale: 1, delay: 0.6 });
          cta.classList.remove("is-in");
          gsap.to(ecg, { p: 0, duration: 0.5, onUpdate: drawEcg, overwrite: true });
          gsap.to(count, { v: 0, duration: 0.5, overwrite: true, onUpdate: () => (num.textContent = fmt(count.v)) });
          gsap.to(labels, { yPercent: 110, duration: 0.3, overwrite: true });
          gsap.to(fills, { scaleY: 0, duration: 0.3, overwrite: true });
          shown = -1;
        };

        // The name arrives as the section comes into view.
        gsap
          .timeline({ scrollTrigger: { trigger: stage, start: "top 60%", once: true } })
          .from(q(".heart__name .mask__in"), { yPercent: 112, duration: 1.2, ease: "expo.out", stagger: 0.09 })
          .from(mark, { autoAlpha: 0, y: 20, duration: 1, ease: "expo.out" }, 0.2);

        const steps = createSteps({
          trigger: stage,
          steps: n + 1,
          stepVh: 60,
          scrollTo,
          onStep: (i, prev) => {
            if (i === 0) return close();
            if (prev === 0 || shown < 0) {
              open();
              stat(i - 1, 0.75);
            } else stat(i - 1);
          },
        });
        return () => {
          steps.kill();
          iris?.kill();
        };
      });

      // Small screens: no pin. Each figure counts once as it enters.
      mm.add(`${MOTION_OK} and (max-width: 899px)`, () => {
        const cta = q<HTMLElement>(".heart__bottom .cta")[0];
        ScrollTrigger.create({ trigger: cta, start: "top 94%", once: true, onEnter: () => cta.classList.add("is-in") });
        q<HTMLElement>(".heart__row").forEach((row, i) => {
          const el = row.querySelector<HTMLElement>(".heart__row-num")!;
          const state = { v: 0 };
          el.textContent = "0";
          gsap.to(state, {
            v: h.stats[i].value,
            duration: 1.6,
            ease: "power3.out",
            onUpdate: () => (el.textContent = fmt(state.v)),
            scrollTrigger: { trigger: row, start: "top 88%", once: true },
          });
        });
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="heart" id="heart" ref={root}>
      <div className="heart__stage">
        <div className="heart__cover">
          <svg className="heart__cover-line" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
            <path d={D} />
          </svg>
          <div className="heart__cover-in">
            <span className="heart__mark" aria-hidden>
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
              </svg>
            </span>
            <h2 className="heart__name">
              {h.title.map((l) => (
                <span className="mask" key={l}>
                  <span className="mask__in">{l}</span>
                </span>
              ))}
            </h2>
          </div>
        </div>

        <div className="heart__body">
          <header className="heart__top">
            <div>
              <BrandLabel tone="red" reveal={false}>
                {h.eyebrow}
              </BrandLabel>
              <Lines lines={h.lines} as="h3" className="h2" reveal={false} />
            </div>
            <p className="heart__text">{h.text}</p>
          </header>

          <div className="heart__ecg" aria-hidden>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
              <path d={D} className="heart__ghost" />
              <path d={D} className="heart__trace" />
              <path d={D} className="heart__tip" />
            </svg>
          </div>

          <div className="heart__bottom">
            {/* Desktop: one figure at a time */}
            <div className="heart__stat" aria-hidden>
              <p className="heart__num">
                <span className="heart__num-value">{fmt(h.stats[0].value)}</span>
              </p>
              <div className="heart__caption">
                <div className="heart__labels">
                  {h.stats.map((s) => (
                    <p className="heart__label" key={s.label}>
                      <span className="mask">
                        <span className="mask__in">{s.label}</span>
                      </span>
                    </p>
                  ))}
                </div>
                <p className="heart__per">{h.per}</p>
              </div>
            </div>
            {/* Small screens, reduced motion and screen readers: all four */}
            <ul className="heart__list">
              {h.stats.map((s) => (
                <li className="heart__row" key={s.label}>
                  <span className="heart__row-num">{fmt(s.value)}</span>
                  <span className="heart__row-label">
                    {s.label} <span>{h.per}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Cta href="#" reveal="manual">
              {h.cta}
            </Cta>
          </div>

          <div className="heart__strip" aria-hidden>
            {h.stats.map((s) => (
              <span className="heart__seg" key={s.label}>
                <span className="heart__seg-fill" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
