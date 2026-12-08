"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { HERO_IMAGES, NEWS_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines } from "./ui";

/**
 * A short prompt to the departments page. The picture is two portrait photos
 * in layers: the main one with a yellow block set behind it and offset, so it
 * reads as a raised panel, and a smaller one over its lower corner with the
 * brand's thin turquoise frame behind it. Everything arrives once, in order,
 * and then stays still — no parallax, no floating.
 */
export default function Finder() {
  const { t, rtl } = useSite();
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
          .timeline({ scrollTrigger: { trigger: q(".find__art")[0], start: "top 78%", once: true } })
          // The main photo opens from its leading edge…
          .fromTo(q(".find__main"), { clipPath: lead }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut" }, 0)
          .fromTo(q(".find__main .find__img"), { scale: 1.18 }, { scale: 1, duration: 2, ease: "expo.out" }, 0.2)
          // …the yellow block slides out from behind it…
          .from(q(".find__block"), { xPercent: 11 * back, yPercent: -8, duration: 1.2, ease: "expo.out" }, 0.9)
          // …the small photo rises over its corner, and its frame slides out last.
          .from(q(".find__sub"), { y: 56, autoAlpha: 0, duration: 1.2, ease: "expo.out" }, 0.75)
          .from(q(".find__frame"), { xPercent: -10 * back, yPercent: 8, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 1.15);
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
            <Cta href="#services">{f.cta}</Cta>
            <a href="#" className="tlink" data-reveal="">
              {f.link}
            </a>
          </div>
        </div>

        <div className="find__art" aria-hidden>
          <span className="find__block" />
          <div className="find__ph find__main">
            <Image className="find__img" src={NEWS_IMAGES[2]} alt="" fill sizes="(max-width: 900px) 64vw, 30vw" />
          </div>
          <span className="find__frame" />
          <div className="find__ph find__sub">
            <Image className="find__img" src={HERO_IMAGES[1]} alt="" fill sizes="(max-width: 900px) 42vw, 20vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
