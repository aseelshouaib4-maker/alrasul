"use client";

import { useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/content";
import { achievements, achievementsDictionaries, type Category } from "@/lib/achievements";
import { ACHIEVEMENT_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain, PageBanner } from "../about/parts";
import { Timeline } from "./Timeline";
import { Statistics } from "./Statistics";
import { Recognitions } from "./Recognitions";

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready, locale, scrollTo } = useSite();
  const a = achievementsDictionaries[locale];
  const items = useMemo(() => achievements(locale), [locale]);
  const [cat, setCat] = useState<Category | "all">("all");
  // A block chosen in the statistics: show everything, go up to the timeline and bring that one up.
  const [target, setTarget] = useState<string | null>(null);
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab md av" id="top">
        <PageBanner crumb={a.title} image={ACHIEVEMENT_IMAGES.banner} />
        <Timeline items={items} cat={cat} setCat={setCat} target={target} onArrive={() => setTarget(null)} />
        <Statistics
          items={items}
          onPick={(slug) => {
            setCat("all");
            setTarget(slug);
            // To the year and the photos, past the title, so the name is on screen on a laptop too.
            const head = root.current!.querySelector("#all .ab-head")!;
            scrollTo(head.getBoundingClientRect().bottom + window.scrollY - 60, { duration: 1.2 });
          }}
          onCategory={(c) => {
            setCat(c);
            // To the choices, so it is clear which one is on.
            scrollTo(root.current!.querySelector("#all .ab-head")!.getBoundingClientRect().top + window.scrollY - 100, { duration: 1.2 });
          }}
        />
        <Recognitions items={items} />
        <LetsConnect index="04" />
      </main>
      <Footer />
    </>
  );
}

/** The Achievements page (site map: Achievements): all of them by category, their statistics, and the recognitions with the services and doctors behind each. */
export default function AchievementsShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/achievements" />
      <Body />
    </SiteProvider>
  );
}
