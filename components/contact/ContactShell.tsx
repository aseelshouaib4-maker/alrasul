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
import { Questions } from "../service/Questions";
import { Emergency } from "./Emergency";
import { Info } from "./Info";
import { Message } from "./Message";

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const c = contactDictionaries[locale];
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab sv ct" id="top">
        <PageBanner crumb={c.title} image={CONTACT_BANNER} />
        <Emergency />
        <Info />
        <Message index="02" />
        <Questions index="03" label={c.faqs.label} lines={[c.faqs.title]} faqs={{ items: c.faqs.items, photo: { src: "/images/rah/service-maternity.jpg", at: "60% 30%" } }} />
        <LetsConnect index="04" contact="#message" />
      </main>
      <Footer />
    </>
  );
}

/** The Contact page (site map: contact info, map, submit a complaint, FAQs, emergency contact info). */
export default function ContactShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/contact" />
      <Body />
    </SiteProvider>
  );
}
