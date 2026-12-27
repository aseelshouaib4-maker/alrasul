"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

/**
 * The opening: a nurse and a newborn, under the landing hero's own veil, with
 * the title beside the brand bar. It holds still while the page rises over it.
 */
export default function Banner() {
  const a = useCopy();
  const { ready } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready || !matchMedia(MOTION_OK).matches) return;
      gsap
        .timeline({ delay: 0.1 })
        .fromTo(".photo__in", { scale: 1.16 }, { scale: 1, duration: 2.6, ease: "expo.out" }, 0)
        .from(".au-ban__bar", { scaleY: 0, duration: 1.1, ease: "expo.out" }, 0.25)
        .from(".mask__in", { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1 }, 0.35)
        .from(".au-ban__lead", { y: 20, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 0.7);
    },
    { scope: root, dependencies: [ready] },
  );

  // As the page rises over it, the photo comes slowly closer and the words lift away.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "none" }, scrollTrigger: { start: 0, end: () => root.current!.offsetHeight, scrub: true, invalidateOnRefresh: true } })
          .fromTo(".photo", { scale: 1 }, { scale: 1.3 }, 0)
          .fromTo(".au-ban__copy", { y: 0 }, { y: -140 }, 0);
      });
    },
    { scope: root },
  );

  return (
    <section className="au-ban" ref={root}>
      <Photo src="/images/rah/about-newborn.jpg" sizes="(max-width: 899px) 240vw, 135vw" priority />
      <div className="hero__veil" aria-hidden />
      <div className="au-ban__copy">
        <div className="au-ban__head">
          <span className="au-ban__bar" aria-hidden />
          <Lines as="h1" lines={a.banner.title} className="au-ban__title" reveal={false} />
        </div>
        <p className="au-ban__lead">{a.banner.lead}</p>
      </div>
    </section>
  );
}
