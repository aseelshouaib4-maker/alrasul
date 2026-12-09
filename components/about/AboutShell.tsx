"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import type { ChapterSlug } from "@/lib/about";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import { Curtain } from "./parts";
import Overview from "./Overview";
import Mission from "./Mission";
import Numbers from "./Numbers";
import HeartBrief from "./HeartBrief";
import Recognitions from "./Recognitions";
import Quality from "./Quality";

const PAGES: Record<ChapterSlug, () => React.ReactElement> = {
  "": Overview,
  "mission-vision": Mission,
  "in-numbers": Numbers,
  "heart-center": HeartBrief,
  recognitions: Recognitions,
  "quality-safety": Quality,
};

function Body({ chapter }: { chapter: ChapterSlug }) {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();
  const Page = PAGES[chapter];

  // The shared reveal language, set going once the curtain lifts.
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab" id="top">
        <Page />
      </main>
      <Footer wave={false} />
    </>
  );
}

/** Every About page: the bar (clear over the banner photo, solid once scrolled), the chapter, the footer. */
export default function AboutShell({ locale, chapter }: { locale: Locale; chapter: ChapterSlug }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/about" />
      <Body chapter={chapter} />
    </SiteProvider>
  );
}
