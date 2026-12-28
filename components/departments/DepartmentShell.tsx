"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/content";
import { departmentPhotos } from "@/lib/departmentPage";
import { departmentsDictionaries, type DepartmentSlug } from "@/lib/departments";
import { specialtiesOf, teamOf } from "@/lib/directory";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { PageBanner, SecHead } from "../about/parts";
import { DoctorList } from "./DoctorList";
import Intro from "./Intro";
import { Services } from "./Services";
import { land } from "./parts";
import "./department-page.css";

function Body({ slug }: { slug: DepartmentSlug }) {
  const { ready, setReady, locale } = useSite();
  const root = useRef<HTMLElement>(null);
  const d = departmentsDictionaries[locale];
  const dept = d.items.find((it) => it.slug === slug)!;
  const team = teamOf(locale, slug);
  useEffect(() => {
    setReady(true);
    land();
  }, [setReady]);
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab dp" id="top">
        <PageBanner crumb={dept.name} image={departmentPhotos[slug].banner} parent={{ label: d.title, href: `/${locale}/departments` }} />
        <Intro dept={dept} doctors={team.length} />
        <Services dept={dept} />
        {team.length > 0 && (
          <section className="sec dd" id="doctors">
            <SecHead index="03" label={d.page.doctors} lines={d.page.doctorsLines} className="docs__head" />
            <DoctorList doctors={team} specialties={specialtiesOf(locale, slug)} />
          </section>
        )}
        <LetsConnect index={team.length ? "04" : "03"} />
      </main>
      <Footer />
    </>
  );
}

/**
 * A department's own page (site map: Departments › All Departments): its name,
 * what it is about, its services and its doctors. A department whose doctors
 * the directory does not list yet goes from its services to the closing band.
 */
export default function DepartmentShell({ locale, slug }: { locale: Locale; slug: DepartmentSlug }) {
  return (
    <SiteProvider locale={locale}>
      <Header current="/departments" />
      <Body slug={slug} />
    </SiteProvider>
  );
}
