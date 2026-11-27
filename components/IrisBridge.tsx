"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { coverRadius } from "@/lib/iris";

type Tone = "paper" | "mint" | "deep" | "red";

/**
 * Chapter transition. A pinned viewport where an aperture opens from a point,
 * flooding the screen with the next section's colour. The chapter title is drawn
 * twice — once in each colour scheme — so it inverts exactly along the iris edge.
 * An optional image floats up behind the title inside the opening aperture.
 */
export default function IrisBridge({
  from,
  to,
  index,
  title,
  origin = "50% 58%",
  image,
  accent,
}: {
  from: Tone;
  to: Tone;
  index: string;
  title: string;
  origin?: string;
  image?: { src: string; width: number; height: number };
  /** Colours the revealed title and draws the iris edge as a ring (needed when
   *  both sides are the same colour, e.g. white onto white). */
  accent?: "red" | "turquoise";
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.set(".iris__reveal", { clipPath: `circle(0% at ${origin})` });
        const tl = gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              // With an image, hold longer so it can be seen after the iris opens.
              end: image ? "+=170%" : "+=90%",
              pin: true,
              scrub: 0.5,
              anticipatePin: 1,
            },
          })
          .fromTo(".iris__point", { scale: 1 }, { scale: 0, duration: 0.15 }, 0)
          .to(".iris__reveal", { clipPath: `circle(${coverRadius(origin)}% at ${origin})`, duration: 1, ease: "power2.in" }, 0)
          .fromTo(".iris__copy", { scale: 0.86 }, { scale: 1.04, duration: 1 }, 0)
          .fromTo(".iris__idx", { y: 30 }, { y: 0, duration: 1 }, 0);
        if (accent) {
          // A ring that tracks the clip radius. clip-path % radii are relative to
          // sqrt(w² + h²) / √2 of the reveal layer, so convert that to pixels.
          const reveal = root.current!.querySelector<HTMLElement>(".iris__reveal")!;
          const ring = root.current!.querySelector<HTMLElement>(".iris__ring")!;
          const full = coverRadius(origin);
          const state = { r: 0 };
          const draw = () => {
            const ref = Math.hypot(reveal.offsetWidth, reveal.offsetHeight) / Math.SQRT2;
            const d = (2 * state.r * ref) / 100;
            ring.style.width = ring.style.height = `${d}px`;
            ring.style.marginLeft = ring.style.marginTop = `${-d / 2}px`;
          };
          tl.to(state, { r: full, duration: 1, ease: "power2.in", onUpdate: draw }, 0).fromTo(
            ring,
            { opacity: 1 },
            { opacity: 0, duration: 0.25 },
            0.8,
          );
        }
        if (image) {
          tl.fromTo(".iris__media", { yPercent: 18, scale: 1.2 }, { yPercent: 0, scale: 1, duration: 1.3, ease: "power2.out" }, 0)
            .fromTo(".iris__media-in", { rotate: 6 }, { rotate: -3, duration: 1.9, ease: "sine.inOut" }, 0)
            .to(".iris__copy", { y: -20, duration: 0.9 }, 1);
        }
      });
      // Reduced motion: show the destination state.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(".iris__reveal", { clipPath: "none" });
      });
    },
    { scope: root },
  );

  const copy = (
    <div className="iris__copy">
      <span className="iris__idx">{index}</span>
      <span className="iris__title">{title}</span>
    </div>
  );

  return (
    <section
      className={`iris tone-${from}${image ? " iris--media" : ""}${accent ? ` iris--${accent}` : ""}`}
      ref={root}
      aria-hidden
    >
      <div className="iris__base">
        {copy}
        <span className="iris__point" style={{ left: origin.split(" ")[0], top: origin.split(" ")[1] }} />
      </div>
      <div className={`iris__reveal tone-${to}`}>
        {image && (
          <div className="iris__media">
            <div className="iris__media-in">
              <Image src={image.src} alt="" width={image.width} height={image.height} sizes="(max-width: 900px) 70vw, 40vw" />
            </div>
          </div>
        )}
        {copy}
      </div>
      {accent && <span className="iris__ring" style={{ left: origin.split(" ")[0], top: origin.split(" ")[1] }} />}
    </section>
  );
}
