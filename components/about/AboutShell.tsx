"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import { Banner, Curtain } from "./parts";
import Overview from "./Overview";
import Mission from "./Mission";
import Numbers from "./Numbers";
import HeartBrief from "./HeartBrief";
import Recognitions from "./Recognitions";
import Quality from "./Quality";

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();

  // The site's shared reveal language (components/motion.ts), set going once the curtain lifts.
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab" id="top">
        <Banner />
        <Overview />
        <Mission />
        <Numbers />
        <HeartBrief />
        <Recognitions />
        <Quality />
      </main>
      <Footer />
    </>
  );
}

/**
 * About us, on one page: the banner, then the six sections of the site map in
 * order, each opening on its numbered label as the homepage's sections do. The
 * nav's About menu points at each section's anchor.
 */
export default function AboutShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/about" />
      <Body />
    </SiteProvider>
  );
}
