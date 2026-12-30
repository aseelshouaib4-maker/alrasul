"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { portfolioDictionaries, type Portfolio } from "@/lib/portfolio";
import { DOCTOR_CUTS, HERO_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Cta, Photo } from "../ui";

/**
 * The opening. At the start side the specialty, the name, a sentence or two and
 * the way to book. At the end side the doctor, cut out of the portrait and
 * standing on the section's bottom edge, before the shapes of the homepage's
 * Featured services. Without a photo the block holds the hospital.
 */
export function Hero({ p }: { p: Portfolio }) {
  const { locale, ready } = useSite();
  const root = useRef<HTMLElement>(null);
  const d = p.doctor;
  const cut = DOCTOR_CUTS[d.photo ?? ""];

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "expo.out", duration: 1.3 } })
          .from(".hr__block", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" }, 0)
          .from([".hr__slim", ".hr__frame", ".hr__dots"], { y: (i) => 40 + i * 25, autoAlpha: 0, stagger: 0.09 }, 0.35)
          .from(".hr__rise > *, .hr__name > *", { y: 22, autoAlpha: 0, stagger: 0.08 }, 0.2)
          .from(".hr__who img", { yPercent: 14, autoAlpha: 0 }, 0.45);
        // The shapes travel at their own pace; the doctor stays on the edge.
        const scrollTrigger = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hr__drift", { y: (i) => [-70, -34][i], ease: "none", scrollTrigger });
      });
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    <section className="hr" id="about" ref={root}>
      <div className="hr__rise">
        <div className="hr__name">
          <p className="hr__role">{d.roles.join(locale === "ar" ? "، " : ", ")}</p>
          <h1 dir={/[\u0600-\u06ff]/.test(d.name) ? "rtl" : "ltr"}>{d.name}</h1>
        </div>
        {p.intro && <p className="hr__text">{p.intro}</p>}
        <Cta href={`/${locale}?doctor=${d.slug}#book`} reveal="none">
          {portfolioDictionaries[locale].book}
        </Cta>
      </div>
      <div className="hr__art" data-cut={!!cut} aria-hidden>
        <span className="hr__drift">
          <span className="hr__dots" />
        </span>
        <span className="hr__drift">
          <span className="hr__slim" />
        </span>
        <span className="hr__block">{!cut && <Photo src={HERO_IMAGES[0]} sizes="(max-width: 899px) 90vw, 40vw" priority />}</span>
        <span className="hr__frame" />
        {cut && (
          <span className="hr__who" style={{ "--near": cut.near } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cut.src} width={cut.w} height={cut.h} alt="" fetchPriority="high" />
          </span>
        )}
      </div>
    </section>
  );
}
