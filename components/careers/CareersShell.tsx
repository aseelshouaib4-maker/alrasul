"use client";

import { useMemo, useRef } from "react";
import type { Locale } from "@/lib/content";
import { careersDictionaries, vacancies } from "@/lib/careers";
import { CAREERS_BANNER } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain, PageBanner } from "../about/parts";
import { Join } from "./Join";
import { Openings } from "./Openings";

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const items = useMemo(() => vacancies(locale), [locale]);
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab cr" id="top">
        <PageBanner crumb={careersDictionaries[locale].title} image={CAREERS_BANNER} />
        <Openings items={items} />
        <Join />
        <LetsConnect index="03" />
      </main>
      <Footer />
    </>
  );
}

/** The Careers page (site map: available vacancies, sending a CV). There is no application form: the CV is all that is asked (Bayan, 2026-12-30). */
export default function CareersShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/careers" />
      <Body />
    </SiteProvider>
  );
}
