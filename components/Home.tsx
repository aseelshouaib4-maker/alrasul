"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import { SiteProvider } from "./SiteContext";
import { useReveals } from "./motion";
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
import Portal from "./Portal";
import Contact from "./Contact";
import PaletteSwitch from "./PaletteSwitch";

/** The patient portal section is parked until it is redesigned. */
const SHOW_PORTAL = false;

function Page() {
  const root = useRef<HTMLElement>(null);

  // One reveal language for the whole site (components/motion.ts). Runs after
  // the sections' own pins exist, so ScrollTrigger measures every start with
  // pin spacing in place.
  useReveals(root);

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
        {SHOW_PORTAL && <Portal />}
        <Contact />
      </div>
      <PaletteSwitch />
    </main>
  );
}

export default function Home({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale} home>
      <Preloader />
      <Header />
      <Page />
    </SiteProvider>
  );
}
