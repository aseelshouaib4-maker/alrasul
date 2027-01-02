"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP, PHONE, BETWEEN } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { BCI_URL } from "@/lib/content";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta } from "./ui";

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
/** Where each beat's R peak sits, as a share of the line's width: the clickable spikes. */
const PEAKS = Array.from({ length: BEATS }, (_, b) => ((b * W) / BEATS + (W / BEATS) * 0.28 + 82) / W);
const fmt = (v: number) => Math.round(v).toLocaleString("en-US");

/**
 * Heart Center. It opens on its name in red, beating, set around the section's
 * heartbeat line: "Heart" above it, flown in from the start side, "Center"
 * below it, from the end side. The line is the stats' own and never moves. The
 * first scroll sends the words on through, out the far side (each keeps the
 * direction it came in with), while the content takes its place; after that, each scroll — one gesture, however hard — draws
 * one more heartbeat, then stops while the figure counts to the next statistic.
 * Each statistic brings its own headline and text: the whole block changes
 * with it, only the section's label stays.
 *
 * On a phone one heartbeat fills the screen's width: each scroll carries the line
 * on to the next beat, and that beat's figure springs out of its peak.
 */
export default function Heart() {
  const { t, rtl, scrollTo } = useSite();
  const h = t.heart;
  const n = h.stats.length;
  const root = useRef<HTMLElement>(null);
  const goStat = useRef<(k: number) => void>(() => {});

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      const pinned = (phone: boolean) => () => {
        // How far a line moves to be out of its mask: Arabic letters and their marks reach past the line.
        const out = rtl ? 165 : 112;
        const stage = q<HTMLElement>(".heart__stage")[0];
        const line = q<SVGSVGElement>(".heart__ecg svg")[0];
        const trace = q<SVGPathElement>(".heart__trace")[0];
        const tip = q<SVGPathElement>(".heart__tip")[0];
        const num = q<HTMLElement>(".heart__num-value")[0];
        const labels = q<HTMLElement>(".heart__label .mask__in");
        const cta = q<HTMLElement>(".heart__bottom .cta")[0];
        const spikes = q<HTMLButtonElement>(".heart__spike");
        // Phone: the line is four screens long, and a figure stands on each peak.
        const rail = q<HTMLElement>(".heart__rail")[0];
        const peaks = q<HTMLElement>(".heart__peak-in");
        const peakCounts = h.stats.map(() => ({ v: 0 }));
        const hidePeak = (k: number, duration = 0.35) => gsap.to(peaks[k], { scale: 0, autoAlpha: 0, duration, ease: "power2.in", overwrite: true });
        const toBeat = (k: number, delay = 0, duration = 1.1) =>
          gsap.to(rail, { xPercent: ((rtl ? 1 : -1) * 100 * k) / n, duration, delay, ease: "power3.inOut", overwrite: true });
        if (phone) gsap.set(peaks, { scale: 0, autoAlpha: 0, transformOrigin: "50% 100%" });
        // Per-statistic copy. The opening timeline owns the outer line masks of
        // copy 0 and the texts' wrapper; the swaps below own only the inner
        // lines and the individual texts, so the two never fight.
        const heads = q<HTMLElement>(".heart__head");
        const lns = heads.map((hd) => hd.querySelectorAll<HTMLElement>(".heart__ln"));
        const texts = q<HTMLElement>(".heart__text");
        let copy = 0;
        const len = trace.getTotalLength();
        const ecg = { p: 0 };
        const count = { v: 0 };
        let shown = -1;
        // "Heart" travels on the start side, "Center" on the end side.
        const off = (side: -1 | 1) => side * (rtl ? -1 : 1) * innerWidth * (phone ? 1.1 : 0.75);

        // The line is the stats' own line, never moved: the name is set around it,
        // "Heart" just above and "Center" just below.
        const align = () => {
          const s = stage.getBoundingClientRect();
          const r = line.getBoundingClientRect();
          stage.style.setProperty("--ecg-top", `${r.top - s.top}px`);
          stage.style.setProperty("--ecg-h", `${r.height}px`);
        };
        align();
        ScrollTrigger.addEventListener("refresh", align);

        const drawEcg = () => {
          const at = len * ecg.p;
          trace.style.strokeDashoffset = String(len - at);
          tip.style.strokeDashoffset = String(TIP - at);
          tip.style.opacity = at > 2 ? "1" : "0";
        };
        gsap.set(trace, { strokeDasharray: len });
        gsap.set(tip, { strokeDasharray: `${TIP} ${len + TIP}` });
        gsap.set(labels, { yPercent: out });
        gsap.set(heads, { visibility: "visible" });
        lns.forEach((l, i) => gsap.set(l, { yPercent: i ? out : 0 }));
        gsap.set(texts, { autoAlpha: (i: number) => (i ? 0 : 1) });

        /** Swaps the headline and text from copy `a` to copy `b`. */
        const swapCopy = (a: number, b: number, delay = 0) => {
          if (a === b) return;
          const up = b > a;
          gsap.to(lns[a], { yPercent: up ? -out : out, duration: 0.45, delay, ease: "power3.in", stagger: 0.04, overwrite: true });
          gsap.fromTo(lns[b], { yPercent: up ? out : -out }, { yPercent: 0, duration: 1, delay: delay + 0.4, ease: "expo.out", stagger: 0.08, overwrite: true });
          gsap.to(texts[a], { autoAlpha: 0, y: up ? -14 : 14, duration: 0.4, delay, ease: "power2.in", overwrite: true });
          gsap.fromTo(texts[b], { autoAlpha: 0, y: up ? 18 : -18 }, { autoAlpha: 1, y: 0, duration: 0.9, delay: delay + 0.5, ease: "expo.out", overwrite: true });
          heads.forEach((hd, i) => hd.toggleAttribute("aria-hidden", i !== b));
          copy = b;
        };
        drawEcg();
        num.textContent = "0";

        /** One heartbeat, then the figure and its name. */
        const stat = (k: number, delay = 0) => {
          const up = k > shown;
          // The headline and text follow the figure; on the opening beat copy 0
          // is already rising with the section, so only a jump past it swaps.
          swapCopy(copy, k, shown < 0 ? delay + 0.9 : delay);
          gsap.to(ecg, { p: (k + 1) / n, duration: 1.3, delay, ease: "power2.inOut", onUpdate: drawEcg, overwrite: true });
          gsap.to(count, {
            v: h.stats[k].value,
            duration: 1.3,
            delay: delay + 0.55,
            ease: "power3.out",
            overwrite: true,
            onUpdate: () => (num.textContent = fmt(count.v)),
          });
          if (phone) {
            toBeat(k, delay);
            peaks.forEach((p, i) => {
              if (i > k) return void hidePeak(i);
              const c = peakCounts[i];
              if (i < k) {
                // Passed on the way: it stands on its peak, at its full figure.
                gsap.to(p, { scale: 1, autoAlpha: 1, duration: 0.3, overwrite: true });
                gsap.killTweensOf(c);
                c.v = h.stats[i].value;
                p.textContent = fmt(c.v);
                return;
              }
              // The beat's peak is halfway along its stretch of the line: the figure comes as the trace gets there.
              gsap.fromTo(p, { scale: 0, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9, delay: delay + 0.6, ease: "back.out(1.9)", overwrite: true });
              c.v = 0;
              p.textContent = "0";
              gsap.to(c, { v: h.stats[i].value, duration: 1.2, delay: delay + 0.6, ease: "power3.out", overwrite: true, onUpdate: () => (p.textContent = fmt(c.v)) });
            });
          }
          labels.forEach((l, i) => {
            if (i === k) gsap.fromTo(l, { yPercent: up ? out : -out }, { yPercent: 0, duration: 0.9, delay: delay + 0.55, ease: "expo.out", overwrite: true });
            else if (i === shown) gsap.to(l, { yPercent: up ? -out : out, duration: 0.45, delay, ease: "power3.in", overwrite: true });
            else gsap.set(l, { yPercent: out });
          });
          shown = k;
          spikes.forEach((s, i) => (i === k ? s.setAttribute("aria-current", "true") : s.removeAttribute("aria-current")));
        };

        // The name flies in as the section arrives ("Heart" from the start side,
        // "Center" from the end side) and back out if you scroll back up past it.
        gsap
          .timeline({ scrollTrigger: { trigger: stage, start: "top 65%", toggleActions: "play none none reverse" } })
          .fromTo(q(".heart__word--a"), { x: off(-1), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1.3, ease: "expo.out" }, 0)
          .fromTo(q(".heart__word--b"), { x: off(1), autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 1.3, ease: "expo.out" }, 0.1);

        // The first scroll: the words fly on through and out the far side ("Heart"
        // carries on toward the end side, "Center" toward the start side) while
        // the content takes its place around the same line; then the line beats.
        const swap = gsap
          .timeline({ paused: true })
          .to(q(".heart__word--a .heart__word-mid"), { x: off(1), autoAlpha: 0, duration: 0.8, ease: "power3.in" }, 0)
          .to(q(".heart__word--b .heart__word-mid"), { x: off(-1), autoAlpha: 0, duration: 0.8, ease: "power3.in" }, 0.05)
          .fromTo(q(".heart__top .bl__bar"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out", immediateRender: true }, 0.55)
          .fromTo(q(".heart__top .bl__text"), { xPercent: rtl ? 105 : -105 }, { xPercent: 0, duration: 0.8, ease: "expo.out", immediateRender: true }, 0.65)
          .fromTo(q(".heart__head--0 .mask__in"), { yPercent: out }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, immediateRender: true }, 0.65)
          .fromTo(q(".heart__texts"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", immediateRender: true }, 0.8)
          .fromTo(q(".heart__num, .heart__caption"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08, immediateRender: true }, 0.8)
          .call(() => cta.classList.add("is-in"), [], 1.05);

        const open = () => swap.timeScale(1).play();
        const close = () => {
          swap.timeScale(1.8).reverse();
          cta.classList.remove("is-in");
          if (phone) {
            toBeat(0, 0, 0.7);
            peaks.forEach((_, i) => hidePeak(i, 0.25));
          }
          gsap.to(ecg, { p: 0, duration: 0.5, onUpdate: drawEcg, overwrite: true });
          gsap.to(count, { v: 0, duration: 0.5, overwrite: true, onUpdate: () => (num.textContent = fmt(count.v)) });
          gsap.to(labels, { yPercent: out, duration: 0.3, overwrite: true });
          shown = -1;
          spikes.forEach((s) => s.removeAttribute("aria-current"));
          // Leave copy 0 ready for the next opening: the current copy slides out
          // now, copy 0 is put back once the closing has hidden its masks.
          if (copy !== 0) {
            const was = copy;
            gsap.to(lns[was], { yPercent: out, duration: 0.4, ease: "power3.in", overwrite: true });
            gsap.to(texts[was], { autoAlpha: 0, duration: 0.3, overwrite: true });
            gsap.set(lns[0], { yPercent: 0, delay: 1.1 });
            gsap.set(texts[0], { autoAlpha: 1, y: 0, delay: 1.1 });
            heads.forEach((hd, i) => hd.toggleAttribute("aria-hidden", i !== 0));
            copy = 0;
          }
        };

        const steps = createSteps({
          trigger: stage,
          steps: n + 1,
          stepVh: phone ? 50 : 60,
          hold: phone ? 0.35 : 0,
          scrollTo,
          onStep: (i, prev) => {
            if (i === 0) return close();
            if (prev === 0 || shown < 0) {
              open();
              stat(i - 1, 0.85);
            } else stat(i - 1);
          },
        });
        // A spike on the line takes you to its statistic.
        goStat.current = (k) => steps.go(k + 1);
        return () => {
          goStat.current = () => {};
          steps.kill();
          swap.kill();
          ScrollTrigger.removeEventListener("refresh", align);
        };
      };
      mm.add(`${MOTION_OK} and ${DESKTOP}`, pinned(false));
      mm.add(`${MOTION_OK} and ${PHONE}`, pinned(true));

      // In between: no pin. Each figure counts once as it enters.
      mm.add(`${MOTION_OK} and ${BETWEEN}`, () => {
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
            scrollTrigger: { trigger: row, start: "top 88%" },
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
          {/* Small screens: the cover's own faint trace. On desktop the stats' line is shared. */}
          <svg className="heart__cover-line" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
            <path d={D} />
          </svg>
          <h2 className="heart__name">
            {h.title.map((l, i) => (
              <span className={`heart__word heart__word--${i ? "b" : "a"}`} key={l}>
                <span className="heart__word-mid">
                  <span className="heart__word-in">{l}</span>
                </span>
              </span>
            ))}
          </h2>
        </div>

        <div className="heart__body">
          <header className="heart__top">
            <div>
              <BrandLabel tone="red" index="03" reveal={false}>
                {h.eyebrow}
              </BrandLabel>
              {/* One headline per statistic, stacked in one cell; small screens show the first. */}
              <div className="heart__heads">
                {h.stats.map((s, k) => (
                  <h3 className={`h2 heart__head heart__head--${k}`} key={s.label} aria-hidden={k ? true : undefined}>
                    {s.lines.map((l, i) => (
                      <span className="mask" key={i}>
                        <span className="mask__in">
                          <span className="heart__ln">{l}</span>
                        </span>
                      </span>
                    ))}
                  </h3>
                ))}
              </div>
            </div>
            <div className="heart__texts">
              {h.stats.map((s, k) => (
                <p className="heart__text" key={s.label} aria-hidden={k ? true : undefined}>
                  {s.text}
                </p>
              ))}
            </div>
          </header>

          <div className="heart__ecg">
            <div className="heart__rail">
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
                <path d={D} className="heart__ghost" />
                <path d={D} className="heart__trace" />
                <path d={D} className="heart__tip" />
              </svg>
              {/* Phones: each figure stands on its beat's peak. */}
              <div className="heart__peaks" aria-hidden>
                {h.stats.map((s, k) => (
                  <span className="heart__peak" key={s.label} style={{ insetInlineStart: `${PEAKS[k] * 100}%` }}>
                    <span className="heart__peak-in">{fmt(s.value)}</span>
                  </span>
                ))}
              </div>
            </div>
            {/* Desktop: each spike is a way to its statistic. */}
            <div className="heart__spikes">
              {h.stats.map((s, k) => (
                <button
                  type="button"
                  className="heart__spike"
                  key={s.label}
                  style={{ insetInlineStart: `${PEAKS[k] * 100}%` }}
                  aria-label={`${h.spike}: ${s.label}`}
                  title={s.label}
                  onClick={() => goStat.current(k)}
                />
              ))}
            </div>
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
            <Cta href={BCI_URL} target="_blank" rel="noopener noreferrer" tone="red" reveal="manual" aria-label={t.nav.bciTitle}>
              {h.cta}
            </Cta>
          </div>

        </div>
      </div>
    </section>
  );
}
