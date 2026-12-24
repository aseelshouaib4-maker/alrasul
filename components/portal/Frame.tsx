"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { portalDictionaries } from "@/lib/portal";
import { PORTAL_PHOTO } from "@/lib/testImages";
import { BACK, FRONT } from "../Hem";
import { useSite } from "../SiteContext";
import { Photo } from "../ui";
import { Icon } from "../icons";
import { motionOk } from "../media/parts";

/**
 * The frame every page before the file shares (log in, create account, the
 * first-time details): the form on the start side; beside it, past the
 * homepage's wave stood on end (Hem), the hospital's photo in a white mount
 * with Find care's turquoise block, green outline and dots.
 */
export function Frame({ back, top, wide, children }: { back?: () => void; top?: ReactNode; wide?: boolean; children: ReactNode }) {
  const { locale, rtl, ready } = useSite();
  const p = portalDictionaries[locale];
  const t = p.login;
  const side = useRef<HTMLElement>(null);

  // The picture lands in the homepage's order: photo, block, outline, dots.
  useGSAP(
    () => {
      if (!ready || !motionOk()) return;
      const way = rtl ? 1 : -1;
      gsap
        .timeline({ defaults: { duration: 1.1, ease: "expo.out", clearProps: "all" } })
        .from(".lgn__mount", { y: 40, autoAlpha: 0 }, 0.15)
        .from(".lgn__block", { xPercent: 14 * way, yPercent: -8, autoAlpha: 0 }, 0.45)
        .from(".lgn__line", { xPercent: -6 * way, yPercent: 6, autoAlpha: 0 }, 0.6)
        .from(".lgn__dots", { autoAlpha: 0 }, 0.75);
    },
    { scope: side, dependencies: [ready] },
  );

  return (
    <div className="lgn__app" data-wide={wide || undefined}>
      <div className="lgn__main">
        <div className="lgn__top">
          {back ? (
            <button type="button" className="ppi" aria-label={p.join.back} title={p.join.back} onClick={back}>
              <Icon name="chevron-left" size={18} stroke={1.75} className="lgn__arrow" />
            </button>
          ) : (
            <a className="ppi" href={`/${locale}`} aria-label={t.site} title={t.site}>
              <Icon name="chevron-left" size={18} stroke={1.75} className="lgn__arrow" />
            </a>
          )}
          {top && <span className="lgn__swap">{top}</span>}
        </div>
        {children}
      </div>

      <aside className="lgn__side" ref={side} aria-hidden>
        <svg className="lgn__wave" viewBox="0 0 160 1440" preserveAspectRatio="none">
          <g transform="matrix(0 1 -1 0 160 0)">
            <path className="hem__back" d={BACK} />
            <path className="hem__front" d={FRONT} />
          </g>
        </svg>
        <span className="lgn__dots" />
        <div className="lgn__art">
          <span className="lgn__block" />
          <div className="lgn__mount">
            <div className="lgn__photo">
              <Photo src={PORTAL_PHOTO} sizes="(max-width: 899px) 1px, 1400px" priority />
            </div>
          </div>
          <span className="lgn__line" />
        </div>
      </aside>
    </div>
  );
}
