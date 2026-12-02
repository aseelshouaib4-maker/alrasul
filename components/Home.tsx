"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import type { Locale } from "@/lib/content";
import { SiteProvider } from "./SiteContext";
import Preloader from "./Preloader";
import Header from "./Header";
import Hero from "./Hero";
import Booking from "./Booking";
import Services from "./Services";
import Finder from "./Finder";
import Why from "./Why";
import Heart from "./Heart";
import Achievements from "./Achievements";
import News from "./News";
import Contact from "./Contact";

function Page() {
  const root = useRef<HTMLElement>(null);

  // One reveal language for the whole page. Runs after the sections' own pins
  // exist, so ScrollTrigger measures every start with pin spacing in place.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const rtl = document.documentElement.dir === "rtl";
        // Headlines: each line rises from behind its own edge.
        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
          gsap.from(el.querySelectorAll(".mask__in"), {
            yPercent: 112,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 88%" },
          });
        });
        // Brand labels: the bar is drawn, then the name slides out from behind it.
        gsap.utils.toArray<HTMLElement>("[data-bl]").forEach((el) => {
          gsap
            .timeline({ scrollTrigger: { trigger: el, start: "top 90%" } })
            .from(el.querySelector(".bl__bar"), { scaleY: 0, duration: 0.7, ease: "expo.out" })
            .from(el.querySelector(".bl__text"), { xPercent: rtl ? 105 : -105, duration: 0.9, ease: "expo.out" }, 0.15);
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
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 82%" } },
          );
        });
        const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        gsap.set(reveals, { autoAlpha: 0, y: 32 });
        ScrollTrigger.batch(reveals, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }),
        });
      });
      // Calls to action draw themselves out of their brand bar (CSS does the drawing).
      ScrollTrigger.batch("[data-cta]", {
        start: "top 94%",
        once: true,
        onEnter: (batch) => batch.forEach((el, i) => setTimeout(() => el.classList.add("is-in"), i * 90)),
      });
      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <main ref={root}>
      <Hero />
      <div className="sheet">
        <Booking />
        <Services />
        <Why />
        <Heart />
        <Achievements />
        <News />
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
