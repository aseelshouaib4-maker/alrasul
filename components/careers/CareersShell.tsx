"use client";

import { useMemo, useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { Locale } from "@/lib/content";
import { careersDictionaries, vacancies } from "@/lib/careers";
import { CAREERS_BANNER } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain, PageBanner } from "../about/parts";
import { Why } from "./Why";
import { Roles } from "./Roles";
import { Openings } from "./Openings";
import { How } from "./How";

/** The open positions as rows beside a photo. `false` brings back the previous design: one large card, then a grid with filters. */
const JOBS_WITH_PHOTO = true;

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const c = careersDictionaries[locale];
  const items = useMemo(() => vacancies(locale), [locale]);
  useReveals(root, ready);

  // From one section to the next: a coloured section's ground arrives as a
  // block set in the page's margins, then opens to the edges of the screen.
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-ground]", root.current).forEach((el) => {
          gsap.from(el, {
            clipPath: "inset(12% 9% 6% 9%)",
            duration: 1.3,
            ease: "expo.inOut",
            scrollTrigger: { trigger: el.parentElement, start: "top 74%", toggleActions: "play none none reverse" },
          });
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <>
      <main ref={root} className="ab md cr" id="top">
        <PageBanner crumb={c.title} image={CAREERS_BANNER} />
        {/* The banner holds still and the page rises over it. */}
        <div className="cr__sheet">
          <Why />
          {JOBS_WITH_PHOTO ? <Openings items={items} /> : <Roles items={items} />}
          <How />
        </div>
        <LetsConnect index="04" />
      </main>
      <Footer />
    </>
  );
}

/** The Careers page (site map: available vacancies): why join, the open positions and the steps. The application has its own page (ApplyShell). */
export default function CareersShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/careers" />
      <Body />
    </SiteProvider>
  );
}
