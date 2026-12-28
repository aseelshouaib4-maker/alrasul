"use client";

import { useRef } from "react";
import { departmentIntros, departmentPageWords, departmentPhotos } from "@/lib/departmentPage";
import { countOf, type Department } from "@/lib/departments";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { BrandLabel, Lines, Photo } from "../ui";

/**
 * The opening of a department's page. "photo": its photo fills the screen's
 * width, and a white card over the foot holds the section's label, the
 * department's name and what it is about. The photo settles as the page opens, then drifts
 * while it scrolls. "banner": the page has its banner, and the same words stand
 * on a white card over the banner's foot.
 */
export default function Intro({ dept, doctors, opening }: { dept: Department; doctors: number; opening: "photo" | "banner" }) {
  const { locale, ready } = useSite();
  const root = useRef<HTMLElement>(null);
  const copy = departmentIntros[locale][dept.slug];
  const { src, at, side = "right" } = departmentPhotos[dept.slug].intro;

  useGSAP(
    () => {
      if (!ready || opening !== "photo") return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap.from(q(".photo__in"), { scale: 1.12, duration: 2.2, ease: "expo.out" });
        gsap.from(q(".di__card > :not(.bl)"), { autoAlpha: 0, y: 24, duration: 1, ease: "expo.out", stagger: 0.06, delay: 0.1 });
        const scrollTrigger = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(q(".di__pic .photo"), { yPercent: 12, ease: "none", scrollTrigger });
        gsap.to(q(".di__card"), { y: -36, ease: "none", scrollTrigger });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  const about = (
    <>
      <p className="di__text">{copy.text}</p>
      <p className="di__counts">
        <a href="#services">{countOf("services", dept.services.length, locale)}</a>
        {doctors > 0 && <a href="#doctors">{countOf("doctors", doctors, locale)}</a>}
      </p>
    </>
  );

  if (opening === "banner")
    return (
      <section className="di" id="about" ref={root}>
        <div className="di__card">
          <div>
            <BrandLabel index="01">{departmentPageWords[locale].about}</BrandLabel>
            <Lines lines={copy.lines} className="h2" />
          </div>
          <div>{about}</div>
        </div>
      </section>
    );

  return (
    <section className="di" id="about" data-side={side} ref={root}>
      <div className="di__pic" style={{ "--at": at } as React.CSSProperties} aria-hidden>
        <Photo src={src} sizes="100vw" priority />
      </div>
      <div className="di__card">
        <BrandLabel index="01">{departmentPageWords[locale].about}</BrandLabel>
        <h1 className="di__name">{dept.name}</h1>
        <p className="di__line">{copy.lines.join(" ")}</p>
        {about}
      </div>
    </section>
  );
}
