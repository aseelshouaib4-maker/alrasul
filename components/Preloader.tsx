"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { LogoMark } from "./ui";

/** Counts up, then closes like a camera aperture onto the hero disc. */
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
      const at = "50% 50%";
      const num = el.querySelector<HTMLElement>(".pre__num")!;
      const counter = { v: 0 };
      gsap.set(el, { clipPath: `circle(150% at ${at})` });

      gsap
        .timeline({ delay: 0.15 })
        .from(".pre__name .mask__in", { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.08 })
        .from(".pre__mark", { scale: 0.6, autoAlpha: 0, duration: 1, ease: "expo.out" }, 0)
        .to(
          counter,
          {
            v: 100,
            duration: 1.7,
            ease: "power2.inOut",
            onUpdate: () => {
              num.textContent = String(Math.round(counter.v)).padStart(3, "0");
            },
          },
          0,
        )
        .to(".pre__bar span", { scaleX: 1, duration: 1.7, ease: "power2.inOut" }, 0)
        .to(".pre__name .mask__in, .pre__num", { yPercent: -110, duration: 0.6, ease: "expo.in", stagger: 0.04 })
        .to(".pre__mark, .pre__bar", { autoAlpha: 0, duration: 0.4 }, "<")
        .to(el, {
          clipPath: `circle(0% at ${at})`,
          duration: 1.2,
          ease: "expo.inOut",
          onStart: () => setReady(true),
        })
        .set(el, { display: "none" });
    },
    { scope: root },
  );

  return (
    <div className="pre" ref={root} aria-hidden>
      <div className="pre__center">
        <div className="pre__mark">
          <LogoMark height={72} />
        </div>
        <p className="pre__name">
          {t.preloader.map((l) => (
            <span className="mask" key={l}>
              <span className="mask__in">{l}</span>
            </span>
          ))}
        </p>
      </div>
      <div className="pre__foot">
        <span className="mask">
          <span className="pre__num mask__in">000</span>
        </span>
        <div className="pre__bar">
          <span />
        </div>
      </div>
    </div>
  );
}
