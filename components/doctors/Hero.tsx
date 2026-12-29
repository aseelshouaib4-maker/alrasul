"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { portfolioDictionaries, type Portfolio } from "@/lib/portfolio";
import { DOCTOR_CUTS } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta } from "../ui";
import { FOOT, PETALS } from "./lotus";

/**
 * 01: the doctor, cut out of the portrait, standing at the end side in front of
 * the logo's lotus, and what a patient asks first at the start side. The light
 * blue panel behind runs down into the next section. A doctor without a photo
 * gets the lotus alone, whole.
 */
export function Hero({ p }: { p: Portfolio }) {
  const { locale, rtl, ready } = useSite();
  const t = portfolioDictionaries[locale];
  const root = useRef<HTMLElement>(null);
  const d = p.doctor;
  const cut = DOCTOR_CUTS[d.photo ?? ""];
  const and = locale === "ar" ? "، " : ", ";
  const facts = [
    [t.years, d.years ? String(d.years) : ""],
    [t.days, p.days.join(and)],
    [t.languages, p.languages.join(and)],
  ].filter(([, v]) => v);

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        // The panel rises, the lotus opens petal by petal, the doctor steps in front of it.
        gsap
          .timeline({ delay: 0.1, defaults: { ease: "expo.out", duration: 1.5 } })
          .from(".hr__panel", { scaleY: 0, duration: 1.2, ease: "expo.inOut" }, 0)
          .from(".hr__middle", { scale: 0.5, autoAlpha: 0, svgOrigin: FOOT }, 0.45)
          .from(".hr__left", { rotate: 34, scale: 0.6, autoAlpha: 0, svgOrigin: FOOT }, 0.7)
          .from(".hr__right", { rotate: -34, scale: 0.6, autoAlpha: 0, svgOrigin: FOOT }, 0.7)
          .from(".hr__dots", { autoAlpha: 0 }, 0.8)
          .from(".hr__rise > :not(.bl)", { autoAlpha: 0, y: 26, duration: 1.1, stagger: 0.07 }, 0.35);
        if (cut) gsap.from(".hr__who img", { yPercent: 16, autoAlpha: 0, duration: 1.6, ease: "expo.out", delay: 0.75 });
        // Scrolling on, the lotus climbs while the doctor stays behind: the two part.
        const scrollTrigger = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".hr__lotus", { yPercent: -16, ease: "none", scrollTrigger });
        gsap.to(".hr__dots", { yPercent: -45, ease: "none", scrollTrigger });
        gsap.to(".hr__who", { yPercent: 9, ease: "none", scrollTrigger });
      });
    },
    { scope: root, dependencies: [ready, rtl], revertOnUpdate: true },
  );

  return (
    <section className="hr" id="about" data-photo={!!cut} ref={root}>
      <div className="hr__rise">
        <BrandLabel index="01">{t.about}</BrandLabel>
        <h1 dir={/[\u0600-\u06ff]/.test(d.name) ? "rtl" : "ltr"}>{d.name}</h1>
        <p className="hr__role">{d.roles.join(and)}</p>
        {p.intro && <p className="hr__text">{p.intro}</p>}
        {facts.length > 0 && (
          <dl>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="hr__acts">
          <Cta reveal="none" href={`/${locale}?doctor=${d.slug}#book`}>
            {t.book}
          </Cta>
          <a className="tlink" href={`/${locale}/departments/outpatient`}>
            {t.clinics}
          </a>
        </div>
      </div>
      <div className="hr__art" aria-hidden>
        <span className="hr__dots" />
        <span className="hr__panel" />
        <svg className="hr__lotus" viewBox="457.5 194.25 214.5 207">
          <path className="hr__left" d={PETALS.left} />
          <path className="hr__right" d={PETALS.right} />
          <path className="hr__middle" d={PETALS.middle} />
        </svg>
        {cut && (
          <span className="hr__who">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cut.src} width={cut.w} height={cut.h} alt="" fetchPriority="high" />
          </span>
        )}
      </div>
    </section>
  );
}
