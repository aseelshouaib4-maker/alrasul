"use client";

import { useRef } from "react";
import { departmentIntros, departmentPageWords, departmentPhotos } from "@/lib/departmentPage";
import { countOf, type Department } from "@/lib/departments";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { BrandLabel, Lines, Photo } from "../ui";

/**
 * About the department: a wide photo, and a white card standing over its foot.
 * The photo comes in narrower than the screen and opens to its full width as
 * the page scrolls, while the picture inside slowly settles back; the card
 * travels faster than the photo and comes to rest over it.
 */
export default function Intro({ dept, doctors }: { dept: Department; doctors: number }) {
  const { locale } = useSite();
  const root = useRef<HTMLElement>(null);
  const copy = departmentIntros[locale][dept.slug];
  const { src, at, side = "right" } = departmentPhotos[dept.slug].intro;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap.fromTo(
          q(".di__pic"),
          { clipPath: "inset(9% 16% 0% 16%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: q(".di__pic"), start: "top 92%", end: "top 22%", scrub: 0.6 } },
        );
        gsap.fromTo(q(".photo__in"), { scale: 1.28, yPercent: -5 }, { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: q(".di__pic"), start: "top bottom", end: "bottom 40%", scrub: true } });
        gsap.fromTo(q(".di__card"), { y: 150 }, { y: 0, ease: "none", scrollTrigger: { trigger: q(".di__pic"), start: "top 70%", end: "bottom 88%", scrub: 0.8 } });
      });
    },
    { scope: root },
  );

  return (
    <section className="di" id="about" data-side={side} ref={root}>
      <div className="di__pic" style={{ "--at": at } as React.CSSProperties} aria-hidden>
        <Photo src={src} sizes="100vw" />
      </div>
      <div className="di__card">
        <BrandLabel index="01">{departmentPageWords[locale].about}</BrandLabel>
        <Lines lines={copy.lines} className="h2" />
        <p className="di__text">{copy.text}</p>
        <p className="di__counts">
          <a href="#services">{countOf("services", dept.services.length, locale)}</a>
          {doctors > 0 && <a href="#doctors">{countOf("doctors", doctors, locale)}</a>}
        </p>
      </div>
    </section>
  );
}
