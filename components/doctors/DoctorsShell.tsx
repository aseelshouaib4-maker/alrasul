"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import { Curtain } from "../about/parts";
import { Meet } from "./Meet";

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();
  useReveals(root, ready);
  return (
    <>
      <main ref={root} className="ab md dc" id="top">
        <Meet />
      </main>
      <Footer />
    </>
  );
}

/** Find a doctor (under Departments in the site map). It opens on the doctors themselves, not on a banner. */
export default function DoctorsShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header solid current="/departments" />
      <Body />
    </SiteProvider>
  );
}
