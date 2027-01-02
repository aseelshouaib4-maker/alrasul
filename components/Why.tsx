"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK, DESKTOP, PHONE, BETWEEN } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { useSite } from "./SiteContext";
import { BrandLabel, Lines } from "./ui";

/** Brand graphics for the empty areas: dot fields, thin frames, flat blocks. `depth` sets how far each travels. */
const ASK_GFX = [
  { kind: "dots", depth: 0.5 },
  { kind: "frame", depth: 1 },
  { kind: "block", depth: 0.7 },
  { kind: "bar", depth: 1.4 },
];
const ANSWER_GFX = [
  { kind: "tint", depth: 0.5 },
  { kind: "dots", depth: 1.1 },
  { kind: "frame", depth: 0.8 },
];

function Gfx({ items, where }: { items: { kind: string; depth: number }[]; where: string }) {
  return (
    <div className="why__gfx" aria-hidden>
      {items.map((g) => (
        <span className={`why__g why__g--${where}-${g.kind}`} key={g.kind} data-depth={g.depth}>
          <span className="why__g-in" />
        </span>
      ))}
    </div>
  );
}

/**
 * "Why RAH?" opens at full strength: the question, with a drawn question mark
 * whose point is a green circle — the section's one accent. One scroll and that
 * circle opens across the screen to show the answer: three reasons, each under
 * its number. Clicking a number opens its reason; the first one starts open. On a
 * phone each further scroll opens the next reason, its number springing up. Quiet brand graphics sit in the open areas and drift
 * with the scroll and the pointer.
 */
export default function Why() {
  const { t, rtl, scrollTo } = useSite();
  const w = t.why;
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  const pick = useRef<(i: number) => void>(setOpen);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const stage = q<HTMLElement>(".why__stage")[0];
      const reasons = q<HTMLElement>(".why__reason");
      const mm = gsap.matchMedia();

      /** The reasons rise one after the other. */
      const rise = (tl: gsap.core.Timeline, at: number) =>
        tl.fromTo(reasons, { autoAlpha: 0, y: 44 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.16 }, at);

      // Graphics: drift with the scroll (continuous travel, so scrubbed) and lean toward the pointer.
      mm.add(MOTION_OK, () => {
        const gfx = q<HTMLElement>(".why__g");
        const depth = (el: HTMLElement) => Number(el.dataset.depth);
        gfx.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 130 * depth(el) },
            { y: -130 * depth(el), ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 } },
          );
        });
        const movers = gfx.map((el) => {
          const inner = el.firstElementChild as HTMLElement;
          return {
            x: gsap.quickTo(inner, "x", { duration: 1, ease: "power3.out" }),
            y: gsap.quickTo(inner, "y", { duration: 1, ease: "power3.out" }),
            d: depth(el),
          };
        });
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const nx = e.clientX / innerWidth - 0.5;
          const ny = e.clientY / innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * -34 * m.d);
            m.y(ny * -34 * m.d);
          });
        };
        const el = root.current!;
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });

      // Pinned; the circle opens on the first scroll and closes if you go back up.
      // On a phone the reasons take one scroll each.
      const pinned = (phone: boolean) => () => {
        const dot = q<HTMLElement>(".why__dot")[0];
        const flood = q<HTMLElement>(".why__flood")[0];
        const answer = q<HTMLElement>(".why__answer")[0];
        const hook = q<SVGPathElement>(".why__hook path")[0];
        let tl: gsap.core.Timeline | null = null;
        let shown = false;
        let reason = 0;

        // Phone: the open reason's number springs up to full size; the others wait, small.
        const nums = q<HTMLElement>(".why__num");
        const small = 0.56;
        const grow = (k: number, delay = 0) => {
          nums.forEach((n, i) => {
            if (i !== k) return void gsap.to(n, { scale: small, yPercent: 0, rotation: 0, autoAlpha: 1, duration: 0.5, delay, ease: "power3.out", overwrite: true });
            gsap.fromTo(
              n,
              { scale: 0.2, yPercent: 55, rotation: rtl ? 14 : -14, autoAlpha: 0 },
              { scale: 1, yPercent: 0, rotation: 0, autoAlpha: 1, duration: 1.1, delay, ease: "back.out(2)", overwrite: true },
            );
          });
        };
        const turn = (k: number, delay = 0) => {
          reason = k;
          setOpen(k);
          grow(k, delay);
        };
        if (phone) gsap.set(nums, { scale: 0, transformOrigin: rtl ? "100% 50%" : "0% 50%" });

        // The question arrives as it comes into view; the mark is drawn, then its point lands.
        gsap.set(hook, { strokeDasharray: 1, strokeDashoffset: 1 });
        const intro = gsap
          .timeline({ scrollTrigger: { trigger: stage, start: "top 60%", toggleActions: "play none none reverse" } })
          .from(q(".why__q .mask__in"), { yPercent: 112, duration: 1.2, ease: "expo.out", stagger: 0.09 })
          .to(hook, { strokeDashoffset: 0, duration: 0.9, ease: "power3.inOut" }, 0.35)
          .from(dot, { scale: 0, duration: 0.8, ease: "back.out(2.4)" }, 1.05)
          .from(q(".why__ask .why__g-in"), { autoAlpha: 0, scale: 0.9, duration: 1.2, ease: "expo.out", stagger: 0.08 }, 0.3);

        const build = () => {
          // Open from wherever the green point is right now.
          const s = stage.getBoundingClientRect();
          const d = dot.getBoundingClientRect();
          const x = d.left + d.width / 2 - s.left;
          const y = d.top + d.height / 2 - s.top;
          const r = Math.ceil(Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y))) + 8;
          const to = `circle(${r}px at ${x}px ${y}px)`;
          const t2 = gsap
            .timeline({ paused: true })
            .set([flood, answer], { visibility: "visible" })
            // The green point leads as a thin ring; the answer follows right behind it.
            .fromTo(flood, { clipPath: `circle(${d.width / 2}px at ${x}px ${y}px)` }, { clipPath: to, duration: 1.15, ease: "expo.inOut" }, 0)
            .fromTo(answer, { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: to, duration: 1.15, ease: "expo.inOut" }, 0.07)
            .fromTo(q(".why__answer .bl__bar"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out" }, 0.6)
            .fromTo(q(".why__answer .bl__text"), { xPercent: rtl ? 105 : -105 }, { xPercent: 0, duration: 0.8, ease: "expo.out" }, 0.7)
            .fromTo(q(".why__title .mask__in"), { yPercent: 112 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, 0.7)
            .fromTo(q(".why__answer .why__g-in"), { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 0.75);
          rise(t2, 0.9);
          return t2;
        };

        // Two states: the question, then the answer. One scroll moves between them.
        const pin = createSteps({
          trigger: stage,
          steps: phone ? 1 + reasons.length : 2,
          stepVh: phone ? 50 : 75,
          hold: phone ? 0.35 : 0,
          scrollTo,
          onStep: (i) => {
            if (i > 0 && !shown) {
              shown = true;
              intro.progress(1);
              tl?.kill();
              tl = build();
              tl.play();
              if (phone) turn(i - 1, 0.95);
            } else if (i === 0 && shown) {
              shown = false;
              tl?.timeScale(2).reverse();
            } else if (phone && i - 1 !== reason) turn(i - 1);
          },
        });
        if (phone) pick.current = (k) => pin.go(k + 1); // a tap goes to that reason's own place in the scroll
        return () => {
          pick.current = setOpen;
          pin.kill();
          tl?.kill();
        };
      };
      mm.add(`${MOTION_OK} and ${DESKTOP}`, pinned(false));
      mm.add(`${MOTION_OK} and ${PHONE}`, pinned(true));

      // In between: no pin. The answer follows the question.
      mm.add(`${MOTION_OK} and ${BETWEEN}`, () => {
        gsap.set(q(".why__hook path"), { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap
          .timeline({ scrollTrigger: { trigger: stage, start: "top 70%", toggleActions: "play none none reverse" } })
          .from(q(".why__q .mask__in"), { yPercent: 112, duration: 1.2, ease: "expo.out", stagger: 0.09 })
          .to(q(".why__hook path"), { strokeDashoffset: 0, duration: 0.9, ease: "power3.inOut" }, 0.35)
          .from(q(".why__dot"), { scale: 0, duration: 0.8, ease: "back.out(2.4)" }, 1.05);
        const tl = gsap.timeline({ scrollTrigger: { trigger: q(".why__answer")[0], start: "top 72%", toggleActions: "play none none reverse" } });
        tl.fromTo(q(".why__title .mask__in"), { yPercent: 112 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, 0);
        rise(tl, 0.2);
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="why" id="why" ref={root}>
      <div className="why__stage">
        <div className="why__ask">
          <Gfx items={ASK_GFX} where="ask" />
          <h2 className="why__q" aria-label={`${w.eyebrow}?`}>
            <span className="mask">
              <span className="mask__in">{w.lead}</span>
            </span>
            {/* The name and its question mark never part across a line break. */}
            <span className="why__tail">
              <span className="mask">
                <span className="mask__in">{w.brand}</span>
              </span>
              {/* The question mark is drawn to the letters' own weight; its point is the green circle. */}
              <span className="why__mark" aria-hidden>
                <svg className="why__hook" viewBox="0 0 100 122" fill="none">
                  <path d="M14 42A36 36 0 1 1 73.5 69.3C61 80 50 84 50 104V122" pathLength={1} />
                </svg>
                <span className="why__dot" />
              </span>
            </span>
          </h2>
        </div>

        <div className="why__flood" aria-hidden />

        <div className="why__answer">
          <Gfx items={ANSWER_GFX} where="ans" />
          <BrandLabel index="02" reveal={false}>
            {w.eyebrow}
          </BrandLabel>
          <Lines lines={w.lines} as="h3" className="h2 why__title" reveal={false} />
          <ol className="why__reasons" data-open={open}>
            {w.reasons.map((r, i) => (
              <li className="why__reason" key={r.title} data-on={open === i || undefined}>
                <button type="button" className="why__pick" aria-expanded={open === i} aria-controls={`why-${i}`} onClick={() => pick.current(i)}>
                  <span className="why__num">{i + 1}</span>
                  <span className="why__label">{r.title}</span>
                </button>
                <div className="why__more" id={`why-${i}`} aria-hidden={open !== i}>
                  <p>{r.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
