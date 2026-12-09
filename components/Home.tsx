"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import type { Locale } from "@/lib/content";
import { SiteProvider } from "./SiteContext";
import Preloader from "./Preloader";
import Header from "./Header";
import Hero from "./Hero";
import Hem from "./Hem";
import Services from "./Services";
import Finder from "./Finder";
import Why from "./Why";
import Heart from "./Heart";
import Achievements from "./Achievements";
import News from "./News";
import Contact from "./Contact";

function Page() {
  const root = useRef<HTMLElement>(null);

  // One reveal language for the whole page. Everything flies in as it enters
  // and goes back out if you scroll back up past it, so it plays again on the
  // way down. Runs after the sections' own pins exist, so ScrollTrigger
  // measures every start with pin spacing in place.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const replay = "play none none reverse";
      mm.add(MOTION_OK, () => {
        const rtl = document.documentElement.dir === "rtl";
        // Headlines: each line rises from behind its own edge.
        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
          gsap.fromTo(
            el.querySelectorAll(".mask__in"),
            { yPercent: 112 },
            { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 88%", toggleActions: replay } },
          );
        });
        // Brand labels: the dash is drawn, then the number and the name rise out of it.
        gsap.utils.toArray<HTMLElement>("[data-bl]").forEach((el) => {
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: "top 90%", toggleActions: replay } })
            .fromTo(el.querySelector(".bl__bar"), { scaleY: 0 }, { scaleY: 1, duration: 0.7, ease: "expo.out" })
            .fromTo(el.querySelector(".bl__text"), { xPercent: rtl ? 105 : -105 }, { xPercent: 0, duration: 0.9, ease: "expo.out" }, 0.15);
        });
        // Photos drift inside their frames as they pass (continuous travel, so scrubbed).
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          gsap.fromTo(
            el.querySelector(".photo__in"),
            { yPercent: -7, scale: 1.16 },
            { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
        // Frames open from their leading edge.
        gsap.utils.toArray<HTMLElement>("[data-wipe]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 82%", toggleActions: replay } },
          );
        });
        // Blocks fly in: up from below by default, or in from the start or the
        // end side (data-reveal="start" | "end"), one after another.
        const side = (el: Element) => (el as HTMLElement).dataset.reveal;
        const fromX = (el: Element) => {
          const s = side(el) === "start" ? -1 : side(el) === "end" ? 1 : 0;
          return s * (rtl ? -1 : 1) * 110;
        };
        const fromY = (el: Element) => (side(el) === "start" || side(el) === "end" ? 0 : 64);
        const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        gsap.set(reveals, { autoAlpha: 0, x: (_: number, el: Element) => fromX(el), y: (_: number, el: Element) => fromY(el) });
        ScrollTrigger.batch(reveals, {
          start: "top 90%",
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, x: 0, y: 0, duration: 1.15, ease: "expo.out", stagger: 0.09, overwrite: true }),
          onLeaveBack: (batch) =>
            gsap.to(batch, {
              autoAlpha: 0,
              x: (_: number, el: Element) => fromX(el),
              y: (_: number, el: Element) => fromY(el),
              duration: 0.5,
              ease: "power2.in",
              overwrite: true,
            }),
        });
      });
      // Calls to action draw themselves out of their brand bar (CSS does the drawing).
      ScrollTrigger.batch("[data-cta]", {
        start: "top 94%",
        onEnter: (batch) => batch.forEach((el, i) => setTimeout(() => el.classList.add("is-in"), i * 90)),
        onLeaveBack: (batch) => batch.forEach((el) => el.classList.remove("is-in")),
      });
      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <main ref={root}>
      <Hero />
      <div className="sheet">
        <Hem />
        <Services />
        <Why />
        <Heart />
        <News />
        <Achievements />
        <Finder />
        <Contact />
      </div>
    </main>
  );
}

export default function Home({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Preloader />
      <Header />
      <Page />
    </SiteProvider>
  );
}
