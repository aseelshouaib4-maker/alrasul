"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { careersDictionaries } from "@/lib/careers";
import { CAREERS_TEAM } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Photo } from "../ui";
import { SecHead } from "../about/parts";
import { Art } from "./art";

/**
 * 01 · Why join us: two reasons either side of the team's photo, each with its
 * drawing. The photo opens from its
 * middle and the cards come out from behind it, to each side.
 */
export function Why() {
  const { locale, ready, rtl } = useSite();
  const t = careersDictionaries[locale].why;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const wide = innerWidth >= 1000;
        const away = (i: number) => (wide ? { x: (i % 2 ? -1 : 1) * (rtl ? -1 : 1) * 120, y: 0 } : { x: 0, y: 48 });
        gsap
          .timeline({ scrollTrigger: { trigger: ".wj__grid", start: "top 78%", toggleActions: "play none none reverse" }, defaults: { ease: "expo.out" } })
          .from(".wj__ph", { clipPath: "inset(50% 0% 50% 0%)", duration: 1.2, ease: "expo.inOut" }, 0)
          .from(".wj__ph .photo__in", { scale: 1.3, duration: 1.8 }, 0.2)
          .from(".wj__card", { x: (i) => away(i).x, y: (i) => away(i).y, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.55)
          .from(".wj__art", { y: 26, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.8);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec wj" id="why" ref={root}>
      <span className="cr__ground" data-ground="" aria-hidden />
      <SecHead index="01" label={t.label} lines={t.lines} />
      <div className="wj__grid">
        {t.items.map((it) => (
          <div className="wj__card" key={it.title}>
            <Art name={it.art} className="wj__art" />
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </div>
        ))}
        <div className="wj__ph" aria-hidden>
          <Photo src={CAREERS_TEAM} sizes="(max-width: 999px) 100vw, 33vw" />
        </div>
      </div>
    </section>
  );
}
