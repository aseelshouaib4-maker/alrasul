"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta, Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

/**
 * Who we are: two portraits in white mounts, sized and overlapped as in the
 * homepage's Find care and turned the other way round, with a tall, slim
 * turquoise block, the thin green frame and the dot field.
 */
export default function Who() {
  const w = useCopy().who;
  const { href } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const shut = "inset(0% 100% 0% 0%)";
        gsap
          .timeline({ scrollTrigger: { trigger: ".au-who__art", start: "top 78%", toggleActions: "play none none reverse" } })
          .fromTo(".au-who__main", { clipPath: shut }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", clearProps: "clipPath" }, 0)
          .from(".au-who__block", { scaleY: 0, duration: 1.2, ease: "expo.out" }, 0.9)
          .from(".au-who__sub .au-mount", { y: 90, autoAlpha: 0, duration: 1.3, ease: "expo.out" }, 0.7)
          .from(".au-who__frame", { autoAlpha: 0, scale: 0.94, duration: 1.1, ease: "expo.out" }, 1.1)
          .from(".au-who__dots", { autoAlpha: 0, duration: 1.2 }, 1.2);
        // The photo lags behind the page, close to standing still, while the words run ahead of it.
        const through = { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo(".au-who__main .photo__in", { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: through });
        gsap.fromTo(".au-who__sub", { y: 36 }, { y: -36, ease: "none", scrollTrigger: { ...through } });
        gsap.fromTo(".au-who__copy", { y: 60 }, { y: -60, ease: "none", scrollTrigger: { ...through } });
      });
    },
    { scope: root },
  );

  return (
    <section className="au-who" id="who" ref={root}>
      {/* One composed picture: it keeps its own order in both languages, so the newborn is never covered. */}
      <div className="au-who__art" dir="ltr">
        <span className="au-dots au-who__dots" aria-hidden />
        <span className="au-who__block" aria-hidden />
        <div className="au-who__main">
          <div className="au-mount">
            <div className="au-mount__in">
              <Photo src="/images/rah/service-maternity.jpg" alt={w.alt} sizes="(max-width: 899px) 60vw, 28vw" />
            </div>
          </div>
        </div>
        <div className="au-who__sub">
          <div className="au-mount">
            <div className="au-mount__in">
              <Photo src="/images/rah/find-team.jpg" alt={w.altSmall} sizes="(max-width: 899px) 50vw, 24vw" />
            </div>
          </div>
        </div>
        <span className="au-who__frame" aria-hidden />
      </div>
      <div className="au-who__copy">
        <BrandLabel index="01">{w.label}</BrandLabel>
        <Lines lines={w.title} className="h2" />
        <p className="au-text" data-reveal="">
          {w.text}
        </p>
        <Cta href={href("/departments")}>{w.cta}</Cta>
      </div>
    </section>
  );
}
