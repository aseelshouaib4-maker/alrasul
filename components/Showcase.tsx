"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Fi } from "./icons";

const CARD_ICONS = ["ambulance", "stethoscope"];

/**
 * The hospital, revealed on scroll: the photo sits in a dark frame that rises
 * and straightens as it comes into view, two glass cards drift over its corners
 * at different speeds, then a short line lights up word by word.
 */
export default function Showcase() {
  const { t } = useSite();
  const s = t.showcase;
  const root = useRef<HTMLElement>(null);
  const words = s.statement.split(" ");

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Frame: from tilted back and slightly small, to flat and full size.
        gsap.fromTo(
          ".show__frame",
          { rotateX: 22, scale: 0.86, y: 60, transformPerspective: 1600, transformOrigin: "50% 100%" },
          {
            rotateX: 0,
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: { trigger: ".show__stage", start: "top 95%", end: "top 20%", scrub: 0.6 },
          },
        );
        // The photo eases inside the frame (parallax).
        gsap.fromTo(
          ".show__photo",
          { scale: 1.18, yPercent: -4 },
          {
            scale: 1,
            yPercent: 4,
            ease: "none",
            scrollTrigger: { trigger: ".show__stage", start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        // The line lights up word by word.
        gsap.fromTo(
          ".show__word",
          { color: "var(--word-dim)" },
          {
            color: "var(--ink)",
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: ".show__statement", start: "top 85%", end: "bottom 50%", scrub: true },
          },
        );
      });
      // Desktop only: on small screens the cards stay put at the frame's corners.
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        // Cards drift at different speeds, like the reference.
        gsap.fromTo(
          ".show__card--a",
          { y: 140 },
          { y: -80, ease: "none", scrollTrigger: { trigger: ".show__stage", start: "top bottom", end: "bottom top", scrub: true } },
        );
        gsap.fromTo(
          ".show__card--b",
          { y: 60 },
          { y: -180, ease: "none", scrollTrigger: { trigger: ".show__stage", start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    },
    { scope: root },
  );

  return (
    <section className="show" aria-label={s.label} ref={root}>
      <div className="show__stage">
        <figure className="show__frame">
          <div className="show__screen">
            <div className="show__photo">
              <Image
                src="/images/hospital-photo.webp"
                alt={t.hero.photoAlt}
                fill
                sizes="(max-width: 900px) 92vw, 80vw"
                className="show__img"
              />
            </div>
          </div>
        </figure>

        {s.cards.map((c, i) => (
          <div key={c.title} className={`show__card show__card--${i === 0 ? "a" : "b"}`}>
            <span className="show__card-ico" aria-hidden>
              <Fi name={CARD_ICONS[i]} size={18} />
            </span>
            <span className="show__card-body">
              <strong>{c.title}</strong>
              <span>{c.text}</span>
            </span>
          </div>
        ))}
      </div>

      <p className="show__statement">
        {words.map((w, i) => (
          <span className="show__word" key={i}>
            {w}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
