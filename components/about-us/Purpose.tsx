"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { useCopy } from "./AboutUs";

/**
 * Mission and vision, in type alone: two very large words that travel in from
 * opposite sides with the scroll, each with its one sentence beside it.
 */
export default function Purpose() {
  const p = useCopy().purpose;
  const { rtl } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        q<HTMLElement>(".au-pur__row").forEach((row, i) => {
          const from = (i === 0 ? -1 : 1) * (rtl ? -1 : 1);
          gsap.fromTo(
            row.querySelector(".au-pur__word"),
            { x: () => from * innerWidth * 0.5 },
            { x: 0, ease: "power2.out", scrollTrigger: { trigger: root.current, start: i ? "top 85%" : "top 95%", end: i ? "top 5%" : "top 20%", scrub: 0.5, invalidateOnRefresh: true } },
          );
          gsap.from(row.querySelector(".au-pur__text"), {
            autoAlpha: 0,
            y: 30,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: root.current, start: i ? "top 28%" : "top 45%", toggleActions: "play none none reverse" },
          });
        });
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="au-pur" id="mission" ref={root} aria-label={p.title}>
      {[p.mission, p.vision].map((s, i) => (
        <div className={`au-pur__row au-pur__row--${i ? "b" : "a"}`} key={s.word}>
          <h2 className="au-pur__word">{s.word}</h2>
          <p className="au-pur__text">{s.text}</p>
        </div>
      ))}
    </section>
  );
}
