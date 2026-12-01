"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { LogoMark } from "./ui";

/** The brand line is the loader: its bar grows to full height, then the sheet lifts off the hero. */
export default function Preloader() {
  const { t, setReady } = useSite();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(el, { display: "none" });
        setReady(true);
        return;
      }
      gsap
        .timeline({ delay: 0.15 })
        .from(".pre__mark", { autoAlpha: 0, y: 16, duration: 0.9, ease: "expo.out" })
        .from(".pre__bar", { scaleY: 0, duration: 1.5, ease: "power2.inOut" }, 0.1)
        .from(".pre__name .mask__in", { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.25)
        .to(".pre__name .mask__in", { yPercent: -110, duration: 0.5, ease: "expo.in", stagger: 0.04 }, 1.7)
        .to(".pre__mark, .pre__bar", { autoAlpha: 0, duration: 0.35 }, 1.8)
        .to(el, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: 1.1,
          ease: "expo.inOut",
          onStart: () => setReady(true),
        })
        .set(el, { display: "none" });
    },
    { scope: root },
  );

  return (
    <div className="pre" ref={root} aria-hidden>
      <div className="pre__mark">
        <LogoMark height={64} />
      </div>
      <div className="pre__line">
        <span className="pre__bar" />
        <p className="pre__name">
          {t.preloader.map((l) => (
            <span className="mask" key={l}>
              <span className="mask__in">{l}</span>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
