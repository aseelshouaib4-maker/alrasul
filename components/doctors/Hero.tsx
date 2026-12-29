"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { portfolioDictionaries, type Portfolio } from "@/lib/portfolio";
import { DOCTOR_CUTS, HERO_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { BrandLabel, Photo } from "../ui";
import { Visit } from "./Visit";

/**
 * 01: a calm opening. Name, specialty and a sentence at the start side; at the
 * end side the doctor, cut out of the portrait, before one plain arch; the
 * booking form across the foot. Without a photo the arch holds the hospital.
 */
export function Hero({ p }: { p: Portfolio }) {
  const { locale, ready } = useSite();
  const t = portfolioDictionaries[locale];
  const root = useRef<HTMLElement>(null);
  const d = p.doctor;
  const cut = DOCTOR_CUTS[d.photo ?? ""];

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out", duration: 1.1 } })
          .from(".hr__arch", { y: 40, autoAlpha: 0 }, 0.1)
          .from(".hr__rise > :not(.bl)", { y: 18, autoAlpha: 0, stagger: 0.08 }, 0.2)
          .from(".hr__who", { y: 24, autoAlpha: 0 }, 0.35)
          .from(".hv", { y: 24, autoAlpha: 0 }, 0.5);
      });
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    <section className="hr" id="about" ref={root}>
      <div className="hr__rise">
        <BrandLabel index="01">{t.about}</BrandLabel>
        <h1 dir={/[\u0600-\u06ff]/.test(d.name) ? "rtl" : "ltr"}>{d.name}</h1>
        <p className="hr__role">{d.roles.join(locale === "ar" ? "، " : ", ")}</p>
        {p.intro && <p className="hr__text">{p.intro}</p>}
      </div>
      <div className="hr__art" aria-hidden>
        <span className="hr__arch">{!cut && <Photo src={HERO_IMAGES[0]} sizes="(max-width: 899px) 80vw, 36vw" priority />}</span>
        {cut && (
          <span className="hr__who" style={{ "--near": cut.near } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cut.src} width={cut.w} height={cut.h} alt="" fetchPriority="high" />
          </span>
        )}
      </div>
      <Visit />
    </section>
  );
}
