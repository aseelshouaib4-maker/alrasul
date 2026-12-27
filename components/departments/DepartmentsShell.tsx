"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import { departmentsDictionaries } from "@/lib/departments";
import { DEPARTMENT_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain, PageBanner } from "../about/parts";
import FindDoctor from "./FindDoctor";
import Cards from "./Cards";
import "./departments-page.css";

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab dp" id="top">
        <PageBanner crumb={departmentsDictionaries[locale].title} image={DEPARTMENT_IMAGES.banner} />
        <FindDoctor index="01" />
        <Cards index="02" />
        <LetsConnect index="03" />
      </main>
      <Footer />
    </>
  );
}

/** The Departments page (site map: Departments): the banner with Find a doctor across its foot, then all the departments. */
export default function DepartmentsShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/departments" />
      <Body />
    </SiteProvider>
  );
}
