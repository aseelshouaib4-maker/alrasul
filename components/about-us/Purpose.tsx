"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";
import { BrandLabel, Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

const PHOTOS = ["service-cardiology", "service-surgery"].map((n) => `/images/rah/${n}.jpg`);
const ICONS = ["heart-pulse", "eye"] as const;

/**
 * Mission and vision: a photo for each, with its white box centred over the
 * photo's foot. The photos open from the middle outwards and drift behind the
 * boxes, which rise a little faster than the page.
 */
export default function Purpose() {
  const p = useCopy().purpose;
  const { rtl } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".au-pur__item", root.current).forEach((item, i) => {
          const q = gsap.utils.selector(item);
          const inner = (i === 0) !== rtl; // the first photo opens toward its left in English, its right in Arabic
          gsap
            .timeline({ delay: i * 0.12, scrollTrigger: { trigger: item, start: "top 78%", toggleActions: "play none none reverse" } })
            .fromTo(q(".au-pur__pic"), { clipPath: inner ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" }, 0)
            .from(q(".au-pur__box"), { y: 90, autoAlpha: 0, duration: 1.2, ease: "expo.out" }, 0.7);
          const through = { trigger: item, start: "top bottom", end: "bottom top", scrub: true };
          gsap.fromTo(q(".photo__in"), { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: through });
          gsap.fromTo(q(".au-pur__lift"), { y: 26 }, { y: -26, ease: "none", scrollTrigger: { ...through } });
        });
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="au-pur" id="mission" ref={root}>
      <BrandLabel index="02">{p.label}</BrandLabel>
      <Lines lines={p.title} className="h2" />
      <div className="au-pur__row">
        {[p.mission, p.vision].map((s, i) => (
          <article className="au-pur__item" key={s.word}>
            <div className="au-pur__pic">
              <Photo src={PHOTOS[i]} alt={p.alts[i]} sizes="(max-width: 899px) 100vw, 45vw" />
            </div>
            <div className="au-pur__lift">
              <div className="au-pur__box">
                <Icon name={ICONS[i]} size={34} />
                <h3>{s.word}</h3>
                <p>{s.text}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
