"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta, Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

/** Who we are: the building, tall and running off the screen's edge, a turquoise block sliding out from behind it. */
export default function Who() {
  const w = useCopy().who;
  const { rtl, href } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const far = rtl ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
        gsap
          .timeline({ scrollTrigger: { trigger: ".au-who__art", start: "top 78%", toggleActions: "play none none reverse" } })
          .fromTo(".au-who__photo", { clipPath: far }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }, 0)
          .from(".au-who__block", { xPercent: rtl ? -100 : 100, duration: 1.2, ease: "expo.out" }, 0.95);
        // The photo lags behind the page, close to standing still, while the words run ahead of it.
        const through = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo(".au-who__photo .photo__in", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: through });
        gsap.fromTo(".au-who__copy", { y: 130 }, { y: -130, ease: "none", scrollTrigger: { ...through } });
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="au-who" id="who" ref={root}>
      <div className="au-who__copy">
        <BrandLabel>{w.label}</BrandLabel>
        <Lines lines={w.title} className="au-title" />
        <p className="au-text" data-reveal="">
          {w.text}
        </p>
        <Cta href={href("/departments")}>{w.cta}</Cta>
      </div>
      <div className="au-who__art">
        <span className="au-who__block" aria-hidden />
        <div className="au-who__photo">
          <Photo src="/images/rah/service-maternity.jpg" alt={w.alt} sizes="(max-width: 899px) 100vw, 90vw" />
        </div>
      </div>
    </section>
  );
}
