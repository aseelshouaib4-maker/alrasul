"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";
import { BrandLabel, Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

/**
 * Mission and vision: one large photo and, over its corner, a box for each. The
 * photo drifts behind them while the boxes rise a little faster than the page.
 */
export default function Purpose() {
  const p = useCopy().purpose;
  const { rtl } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const far = rtl ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)";
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 55%", toggleActions: "play none none reverse" } })
          .fromTo(".au-pur__pic", { clipPath: far }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut" }, 0)
          .from(".au-pur__frame, .au-pur__dots", { autoAlpha: 0, duration: 1.1 }, 1)
          .from(".au-pur__box", { y: 120, autoAlpha: 0, duration: 1.3, ease: "expo.out", stagger: 0.16 }, 0.6);
        const through = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo(".au-pur__pic .photo__in", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: through });
        gsap.fromTo(".au-pur__boxes", { y: 60 }, { y: -60, ease: "none", scrollTrigger: { ...through } });
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="au-pur" id="mission" ref={root}>
      <div className="au-pur__head">
        <BrandLabel index="02">{p.label}</BrandLabel>
        <Lines lines={p.title} className="h2" />
      </div>
      <div className="au-pur__art">
        <span className="au-dots au-pur__dots" aria-hidden />
        <div className="au-pur__pic">
          <Photo src="/images/rah/service-cardiology.jpg" alt={p.alt} sizes="(max-width: 899px) 100vw, 60vw" />
        </div>
        <span className="au-pur__frame" aria-hidden />
      </div>
      <div className="au-pur__boxes">
        <div className="au-pur__box">
          <Icon name="heart-pulse" size={38} />
          <h3>{p.mission.word}</h3>
          <p>{p.mission.text}</p>
        </div>
        <div className="au-pur__box au-pur__box--b">
          <Icon name="eye" size={38} />
          <h3>{p.vision.word}</h3>
          <p>{p.vision.text}</p>
        </div>
      </div>
    </section>
  );
}
