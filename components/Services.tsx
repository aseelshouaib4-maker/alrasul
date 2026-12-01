"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Arrow, Eyebrow, Visual } from "./ui";
import { SERVICE_IMAGES } from "@/lib/testImages";

const TONES = ["glow", "teal", "sand", "mint", "deep"] as const;

export default function Services() {
  const { t, scrollTo } = useSite();
  const s = t.services;
  const n = s.items.length;
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const layers = gsap.utils.toArray<HTMLElement>(".svc__layer");
        const caps = gsap.utils.toArray<HTMLElement>(".svc__cap");
        gsap.set(layers.slice(1), { clipPath: "circle(0% at 50% 100%)" });
        gsap.set(caps.slice(1), { autoAlpha: 0, y: 16 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".svc__stage",
            start: "top top",
            end: () => `+=${innerHeight * (n - 1) * 0.85}`,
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

        layers.forEach((layer, i) => {
          if (i === 0) return;
          tl.to(layer, { clipPath: "circle(150% at 50% 100%)", duration: 1, ease: "power1.inOut" }, i - 1)
            .to(layers[i - 1].querySelector(".visual"), { scale: 1.18, yPercent: -6, duration: 1 }, i - 1)
            .fromTo(layer.querySelector(".visual"), { scale: 1.25 }, { scale: 1, duration: 1 }, i - 1)
            // overlapping crossfade so the description is never blank mid-swap
            .to(caps[i - 1], { autoAlpha: 0, y: -16, duration: 0.25 }, i - 1 + 0.3)
            .to(caps[i], { autoAlpha: 1, y: 0, duration: 0.3 }, i - 1 + 0.42);
        });
        tl.fromTo(".svc__meter span", { scaleY: 1 / n }, { scaleY: 1, duration: n - 1 }, 0);

        return () => {
          st.current = null;
        };
      });
    },
    { scope: root },
  );

  const jump = (i: number) => {
    const trigger = st.current;
    if (trigger) scrollTo(trigger.start + ((trigger.end - trigger.start) * i) / (n - 1));
  };

  return (
    <section className="svc" id="services" ref={root}>
      <div className="svc__stage">
        <div className="svc__head">
          <Eyebrow index="01">{s.eyebrow}</Eyebrow>
          <h2 className="svc__title">{s.title}</h2>
          {/* The description follows the active service as you scroll */}
          <div className="svc__caps" aria-live="polite">
            {s.items.map((it, i) => (
              <div className="svc__cap" key={it.name} aria-hidden={active !== i}>
                <p>{it.text}</p>
              </div>
            ))}
          </div>
        </div>

        <ol className="svc__list">
          {s.items.map((it, i) => (
            <li key={it.name}>
              <button className="svc__row" data-active={active === i} onClick={() => jump(i)}>
                <span className="svc__num">{String(i + 1).padStart(2, "0")}</span>
                <span className="svc__name">{it.name}</span>
              </button>
            </li>
          ))}
        </ol>

        <div className="svc__frame">
          {s.items.map((it, i) => (
            <div className="svc__layer" key={it.name}>
              <Visual pattern={i} tone={TONES[i % TONES.length]} label={`${t.common.photo} · ${it.name}`} src={SERVICE_IMAGES[i]} alt={it.name} />
              {/* the service's tag rides on its own image */}
              <span className="svc__layer-tag">{it.tag}</span>
            </div>
          ))}
          <div className="svc__meter" aria-hidden>
            <span />
          </div>
        </div>

        {/* View the service currently on screen (replaces "All departments") */}
        <a href="#" className="svc__all pill pill--onphoto" aria-label={`${s.cta}: ${s.items[active].name}`}>
          {s.cta} <Arrow />
        </a>
      </div>

      {/* Mobile / reduced-motion: plain stacked cards */}
      <div className="svc__cards">
        <div className="svc__cards-head">
          <Eyebrow index="01">{s.eyebrow}</Eyebrow>
          <h2 className="svc__title">{s.title}</h2>
          <p className="svc__intro">{s.intro}</p>
        </div>
        {s.items.map((it, i) => (
          <article className="svc__card" key={it.name} data-reveal="">
            <Visual pattern={i} tone={TONES[i % TONES.length]} label={`${t.common.photo} · ${it.name}`} src={SERVICE_IMAGES[i]} alt={it.name} />
            <div>
              <span className="svc__num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{it.name}</h3>
              <p>{it.text}</p>
              <a href="#" className="link">
                {s.cta} <Arrow />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
