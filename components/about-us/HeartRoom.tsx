"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { BCI_URL } from "@/lib/content";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta, Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

/**
 * Beirut Cardiac Institution: the name in red, close on either side of a photo in
 * two halves hung at different heights. Scrolling on, the halves slide together into
 * one picture, which opens until the visitor stands in the catheterization lab;
 * its edges carry the words out with them, and the brief arrives over it.
 */
export default function HeartRoom() {
  const h = useCopy().heart;
  const { rtl } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const s = rtl ? -1 : 1;
        const words = q<HTMLElement>(".au-heart__side");
        const cta = q<HTMLElement>(".cta")[0];
        gsap
          .timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true } })
          .fromTo(".au-heart__stage", { "--apart": 1 }, { "--apart": 0, duration: 0.4 }, 0)
          .fromTo(".au-heart__stage", { "--w": 1 }, { "--w": 0, duration: 0.85 }, 0.32)
          .fromTo(".au-heart__half .photo__in", { scale: 1.34, xPercent: -10, yPercent: 7 }, { scale: 1, xPercent: 0, yPercent: 0, duration: 1.17 }, 0)
          // 0.38 is the window's --l, with the window's timing: the words ride on the photo's edges.
          .to(words[0], { x: () => -s * innerWidth * 0.38, duration: 0.85 }, 0.32)
          .to(words[1], { x: () => s * innerWidth * 0.38, duration: 0.85 }, 0.32)
          .to(".au-heart__label", { autoAlpha: 0, duration: 0.25 }, 0.45)
          .to({}, { duration: 0.4 });
        gsap.from(q(".au-heart__half .photo"), {
          yPercent: (i) => (i ? -100 : 100),
          duration: 1.5,
          ease: "expo.out",
          scrollTrigger: { trigger: root.current, start: "top 45%", toggleActions: "play none none reverse" },
        });
        gsap.from(words, {
          yPercent: 60,
          autoAlpha: 0,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.12,
          scrollTrigger: { trigger: root.current, start: "top 55%", toggleActions: "play none none reverse" },
        });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: () => `top+=${innerHeight * 1.12} top`,
              toggleActions: "play none none reverse",
              onEnter: () => cta.classList.add("is-in"),
              onLeaveBack: () => cta.classList.remove("is-in"),
            },
          })
          .fromTo(".au-heart__veil", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, ease: "power2.out" }, 0)
          .from(".au-heart__copy .bl", { autoAlpha: 0, duration: 0.7 }, 0)
          .from(".au-heart__copy .mask__in", { yPercent: rtl ? 165 : 112, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 0.1)
          .from(".au-heart__text", { autoAlpha: 0, y: 24, duration: 1, ease: "expo.out" }, 0.4);
      });
      mm.add("(prefers-reduced-motion: reduce)", () => root.current!.querySelector(".cta")!.classList.add("is-in"));
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="au-heart" id="heart-center" ref={root}>
      <div className="au-heart__stage">
        <h2 className="au-heart__name">
          {h.words.map((side) => (
            <span className="au-heart__side" key={side[0]}>
              {side.map((w) => (
                <span className="au-heart__word" key={w}>
                  {w}{" "}
                </span>
              ))}
            </span>
          ))}
        </h2>
        <BrandLabel index="04" tone="red" className="au-heart__label">
          {h.label}
        </BrandLabel>
        {["l", "r"].map((side) => (
          <div className={`au-heart__half au-heart__half--${side}`} key={side}>
            <Photo src="/images/rah/hero-cath-lab.jpg" alt={side === "l" ? h.alt : ""} sizes="100vw" />
          </div>
        ))}
        <div className="hero__veil au-heart__veil" aria-hidden />
        <div className="au-heart__copy">
          <BrandLabel index="04" tone="red" reveal={false}>
            {h.label}
          </BrandLabel>
          <Lines as="h3" lines={h.title} className="h2" reveal={false} />
          <p className="au-heart__text">{h.text}</p>
          <Cta href={BCI_URL} tone="red" reveal="manual">
            {h.cta}
          </Cta>
        </div>
      </div>
    </section>
  );
}
