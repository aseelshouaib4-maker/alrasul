"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, MOTION_OK, PHONE } from "@/lib/gsap";
import { FIND_IMAGES } from "@/lib/testImages";
import { SHOW_DEPARTMENTS } from "@/lib/content";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines } from "./ui";

/**
 * A short prompt to the departments page, laid out as in Figma (node 9:254):
 * two portraits in white mounts, the large one high on the far side with a
 * turquoise block behind it, the small one over its lower start corner, a thin
 * green frame across both and a dot field bleeding off the far edge. They arrive
 * in order each time the section comes into view, then stay still.
 */
export default function Finder() {
  const { t, rtl, locale } = useSite();
  const f = t.finder;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const lead = rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)";
        const back = rtl ? 1 : -1; // toward the start, where the decorations tuck in behind the photos
        gsap
          .timeline({ scrollTrigger: { trigger: q(".find__art")[0], start: "top 80%", toggleActions: "play none none reverse" } })
          // The large mount opens from its leading edge…
          .fromTo(q(".find__main"), { clipPath: lead }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" }, 0)
          .fromTo(q(".find__main .find__img"), { scale: 1.18 }, { scale: 1, duration: 1.9, ease: "expo.out" }, 0.2)
          // …the block slides out from behind it…
          .from(q(".find__block"), { xPercent: 14 * back, yPercent: -8, autoAlpha: 0, duration: 1.2, ease: "expo.out" }, 0.75)
          // …the small mount rises over its corner, the frame lands across both, the dots fade up.
          .from(q(".find__sub"), { y: 64, autoAlpha: 0, duration: 1.2, ease: "expo.out" }, 0.6)
          .from(q(".find__frame"), { xPercent: -8 * back, yPercent: 8, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 1)
          .from(q(".find__dots"), { autoAlpha: 0, duration: 1.2, ease: "power2.out" }, 1.1);
      });
      // Phones: the tint opens out to the screen's edges as it comes in, and the two photos drift apart with the scroll.
      mm.add(`${MOTION_OK} and ${PHONE}`, () => {
        const q = gsap.utils.selector(root);
        const side = rtl ? -1 : 1;
        gsap.fromTo(
          root.current,
          { clipPath: "inset(0% 9% 0% 9%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 35%", scrub: 0.4, refreshPriority: -1 } },
        );
        const drift = { trigger: q(".find__art")[0], start: "top bottom", end: "bottom top", scrub: 0.6, refreshPriority: -1 };
        gsap.fromTo(q(".find__main"), { y: 34 }, { y: -34, ease: "none", scrollTrigger: { ...drift } });
        gsap.fromTo(q(".find__sub"), { x: 26 * side }, { x: -10 * side, ease: "none", scrollTrigger: { ...drift } });
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="find sec" id="find" ref={root}>
      <div className="find__grid">
        <div className="find__copy">
          <BrandLabel index="06">{f.eyebrow}</BrandLabel>
          <Lines lines={f.lines} className="h2" />
          <p className="find__text" data-reveal="">
            {f.text}
          </p>
          <div className="find__actions">
            <Cta href={SHOW_DEPARTMENTS ? `/${locale}/departments` : "#services"}>{f.cta}</Cta>
            <a href={SHOW_DEPARTMENTS ? `/${locale}/departments#find-doctor` : "#"} className="tlink" data-reveal="">
              {f.link}
            </a>
          </div>
        </div>

        <div className="find__art" aria-hidden>
          <span className="find__dots" />
          <span className="find__block" />
          <div className="find__ph find__main">
            <div className="find__ph-in">
              <Image className="find__img" src={FIND_IMAGES[0]} alt="" fill sizes="(max-width: 900px) 56vw, 22vw" />
            </div>
          </div>
          <div className="find__ph find__sub">
            <div className="find__ph-in">
              <Image className="find__img" src={FIND_IMAGES[1]} alt="" fill sizes="(max-width: 900px) 48vw, 19vw" />
            </div>
          </div>
          <span className="find__frame" />
        </div>
      </div>
    </section>
  );
}
