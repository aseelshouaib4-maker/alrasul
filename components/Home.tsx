"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import type { Locale } from "@/lib/content";
import { SiteProvider, useSite } from "./SiteContext";
import Preloader from "./Preloader";
import Header from "./Header";
import Hero from "./Hero";
import Showcase from "./Showcase";
import Services from "./Services";
import IrisBridge from "./IrisBridge";
import Why from "./Why";
import Heart from "./Heart";
import Stats from "./Stats";
import Visit from "./Visit";
import Achievements from "./Achievements";
import News from "./News";
import Contact from "./Contact";

function Page() {
  const { t, rtl } = useSite();
  const root = useRef<HTMLElement>(null);

  // Global, non-pinned reveals. Runs after the sections' own pins exist,
  // so ScrollTrigger measures every start/end with pin spacing in place.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
          gsap.from(el.querySelectorAll(".mask__in"), {
            yPercent: 115,
            duration: 1.3,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 88%" },
          });
        });
        const reveals = gsap.utils.toArray<HTMLElement>("[data-reveal]");
        gsap.set(reveals, { autoAlpha: 0, y: 36 });
        ScrollTrigger.batch(reveals, {
          start: "top 90%",
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08 }),
        });
      });
      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <main ref={root}>
      <Hero />
      <Showcase />
      <Services />
      <IrisBridge from="mint" to="paper" index="02" title={t.why.eyebrow} origin={rtl ? "30% 58%" : "70% 58%"} />
      <Why />
      <IrisBridge
        from="paper"
        to="paper"
        accent="red"
        index="03"
        title={t.heart.eyebrow}
        origin="50% 62%"
        image={{ src: "/images/heart-hand.webp", width: 616, height: 1036 }}
      />
      <Heart />
      <Stats />
      <IrisBridge from="paper" to="paper" accent="turquoise" index="04" title={t.visit.eyebrow} origin={rtl ? "72% 50%" : "28% 50%"} />
      <Visit />
      <Achievements />
      <News />
      <IrisBridge from="paper" to="paper" accent="turquoise" index="07" title={t.contact.eyebrow} origin="50% 50%" />
      <Contact />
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
