"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Photo } from "../ui";
import "./service-page.css";

/**
 * Questions that fold, one open at a time, on light blue. The photo stands on
 * the far side as in the homepage's Find care: a white mount, a thin green frame
 * across it, and a dot field bleeding off the screen's edge. Used on a service's
 * page and on Contact; the page's main carries the class "sv".
 */
export function Questions({
  faqs,
  index,
  label,
  lines,
}: {
  faqs: { photo: { src: string; at?: string }; items: { q: string; a: string; link?: { label: string; href: string } }[] };
  index: string;
  label: string;
  lines: string[];
}) {
  const { rtl, href } = useSite();
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  // They arrive in Find care's order: the mount opens from its leading edge, the frame lands across it, the dots fade up.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const toStart = rtl ? 1 : -1;
        gsap
          .timeline({ scrollTrigger: { trigger: q(".qs__art")[0], start: "top 80%", toggleActions: "play none none reverse" } })
          .fromTo(q(".qs__ph"), { clipPath: rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" }, 0)
          .fromTo(q(".qs__ph .photo__in"), { scale: 1.18 }, { scale: 1, duration: 1.9, ease: "expo.out" }, 0.2)
          .from(q(".qs__frame"), { xPercent: -8 * toStart, yPercent: 8, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 0.8)
          .from(q(".qs__dots"), { autoAlpha: 0, duration: 1.2, ease: "power2.out" }, 0.9);
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="sec qs" id="faqs" ref={root}>
      <div className="qs__side">
        <SecHead index={index} label={label} lines={lines} />
        <div data-reveal="">
          {faqs.items.map((x, i) => (
            <div className="qs__item" data-open={open === i || undefined} key={x.q}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`q${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  {x.q}
                  <span className="qs__sign" aria-hidden />
                </button>
              </h3>
              <div className="qs__a" id={`q${i}`} inert={open !== i}>
                <p>
                  {x.a}
                  {x.link && (
                    <>
                      {" "}
                      <a href={href(x.link.href)}>{x.link.label}</a>
                    </>
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="qs__art" style={{ "--at": faqs.photo.at } as React.CSSProperties} aria-hidden>
        <span className="qs__dots" />
        <div className="qs__ph">
          <div className="qs__in">
            <Photo src={faqs.photo.src} sizes="(max-width: 999px) 84vw, 32vw" />
          </div>
        </div>
        <span className="qs__frame" />
      </div>
    </section>
  );
}
