"use client";

import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/content";
import { vacancies } from "@/lib/careers";
import { SiteProvider, useSite } from "../SiteContext";
import Header from "../Header";
import Footer from "../Footer";
import { land } from "../departments/parts";
import { Apply } from "./Apply";

function Body({ slug }: { slug: string }) {
  const { locale, setReady } = useSite();
  const items = useMemo(() => vacancies(locale), [locale]);
  const [role, setRole] = useState(slug);
  useEffect(() => {
    setReady(true);
    land();
  }, [setReady]);

  return (
    <>
      <main className="ab md cr" id="top">
        <Apply items={items} role={role} setRole={setRole} />
      </main>
      <Footer />
    </>
  );
}

/** The application, on a page of its own (site map: Careers › Career form). Reached from an open position, that position is already chosen. */
export default function ApplyShell({ locale, slug = "" }: { locale: Locale; slug?: string }) {
  return (
    <SiteProvider locale={locale}>
      <Header current="/careers" />
      <Body slug={slug} />
    </SiteProvider>
  );
}
