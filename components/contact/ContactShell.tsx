"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import { contactDictionaries } from "@/lib/contact";
import { CONTACT_BANNER } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain, PageBanner } from "../about/parts";
import { Reach } from "./Reach";
import { Write } from "./Write";
import { Faqs } from "./Faqs";

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const c = contactDictionaries[locale];
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab md ct" id="top">
        <PageBanner crumb={c.title} image={CONTACT_BANNER} />
        <Reach />
        <Write />
        <Faqs />
        <LetsConnect index="04" contact="#message" />
      </main>
      <Footer />
    </>
  );
}

/** The Contact page: how to reach the hospital, the map beside a message form, then the questions people ask most. */
export default function ContactShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/contact" />
      <Body />
    </SiteProvider>
  );
}
