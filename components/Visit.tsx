"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Arrow, Visual } from "./ui";
import { VISIT_IMAGES } from "@/lib/testImages";

const TONES = ["teal", "glow", "sand", "deep", "mint", "teal"] as const;

/**
 * Where a card sits in the deck. k = 0 is the front card, k > 0 are fanned
 * behind it, k < 0 has been dealt away. `d` mirrors the fan in Arabic.
 */
function slot(k: number, d: number) {
  if (k < 0) return { xPercent: -95 * d, x: 0, y: 70, rotation: -16 * d, scale: 0.96, autoAlpha: 0, zIndex: 20 };
  const fan = [
    { x: 0, y: 0, rotation: 0, scale: 1 },
    { x: -44, y: -28, rotation: -7, scale: 0.94 },
    { x: 40, y: -48, rotation: 6, scale: 0.9 },
    { x: -12, y: -64, rotation: -2.5, scale: 0.86 },
  ];
  const f = fan[Math.min(k, 3)];
  return {
    xPercent: 0,
    x: f.x * d,
    y: k > 3 ? -70 : f.y,
    rotation: f.rotation * d,
    scale: k > 3 ? 0.82 : f.scale,
    autoAlpha: k > 3 ? 0 : 1,
    zIndex: 10 - k,
  };
}

export default function Visit() {
  const { t, rtl, scrollTo } = useSite();
  const v = t.visit;
  const n = v.steps.length;
  const d = rtl ? -1 : 1;
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const scrubbed = useRef(false);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>(".deck__card");
      const texts = gsap.utils.toArray<HTMLElement>(".deck__text");
      cards.forEach((c, i) => gsap.set(c, slot(i, d)));
      const mm = gsap.matchMedia();

      // Desktop: pinned; each scroll step deals the front card away.
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        scrubbed.current = true;
        gsap.set(texts.slice(1), { autoAlpha: 0, y: 24 });
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: ".deck__stage",
            start: "top top",
            end: () => `+=${innerHeight * (n - 1) * 0.7}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.7 }, ease: "power2.inOut", delay: 0.08 },
            onUpdate: (self) => {
              const i = Math.round(self.progress * (n - 1));
              if (i !== activeRef.current) {
                activeRef.current = i;
                setActive(i);
              }
            },
          },
        });
        st.current = tl.scrollTrigger ?? null;
        for (let j = 0; j < n - 1; j++) {
          cards.forEach((c, i) => tl.to(c, { ...slot(i - j - 1, d), duration: 1, snap: "zIndex" }, j));
          tl.to(texts[j], { autoAlpha: 0, y: -24, duration: 0.3, ease: "power1.in" }, j + 0.2).to(
            texts[j + 1],
            { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" },
            j + 0.45,
          );
        }
        return () => {
          scrubbed.current = false;
          st.current = null;
        };
      });
    },
    { scope: root, dependencies: [rtl] },
  );

  // Small screens / reduced motion: deal the cards with the buttons instead.
  useEffect(() => {
    if (scrubbed.current) return;
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.current?.querySelectorAll<HTMLElement>(".deck__card").forEach((c, i) =>
      gsap.to(c, { ...slot(i - active, d), duration: quick ? 0 : 0.8, ease: "power3.inOut", overwrite: true }),
    );
  }, [active, d]);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(n - 1, i));
    const trigger = st.current;
    if (trigger) scrollTo(trigger.start + ((trigger.end - trigger.start) * next) / (n - 1));
    else setActive(next);
  };

  return (
    <section className="visit deck tone-paper" id="visit" ref={root}>
      <div className="deck__stage">
        <div className="deck__info">
          <p className="deck__eyebrow">
            <span className="eyebrow__idx">04</span>
            <span className="eyebrow__dot" />
            {v.eyebrow}
          </p>
          <p className="deck__count" aria-live="polite">
            <span>{String(active + 1).padStart(2, "0")}</span>
            <span className="deck__count-total">/ {String(n).padStart(2, "0")}</span>
          </p>
          <div className="deck__texts">
            {v.steps.map((s, i) => (
              <div className="deck__text" key={s.title} data-active={active === i}>
                <h3 className="deck__title">{s.title}</h3>
                <p>{s.text}</p>
                <a href="#" className="link">
                  {v.read} <Arrow />
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* The stack is the control: tap/click or Enter/Space deals the next card. */}
        <div
          className="deck__cards"
          role="button"
          tabIndex={0}
          aria-label={`${v.next}: ${v.steps[(active + 1) % n].title}`}
          onClick={() => go((active + 1) % n)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              go((active + 1) % n);
            }
          }}
        >
          {v.steps.map((s, i) => (
            <article className="deck__card" key={s.title} aria-hidden={active !== i}>
              <Visual pattern={i + 1} tone={TONES[i % TONES.length]} src={VISIT_IMAGES[i]} alt={s.title} />
              <span className="deck__chip">
                {String(i + 1).padStart(2, "0")} · {s.title}
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
