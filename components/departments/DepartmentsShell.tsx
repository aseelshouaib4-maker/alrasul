"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import { countOf, departmentsDictionaries } from "@/lib/departments";
import { directory, teamOf } from "@/lib/directory";
import { DEPARTMENT_FOCUS, DEPARTMENT_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import { BrandLabel, Photo } from "../ui";
import { Icon } from "../icons";
import { Curtain, PageBanner, SecHead, Title } from "../about/parts";
import { useListReveal } from "../media/parts";
import { DoctorList } from "./DoctorList";
import { Go, useCarry } from "./parts";

/**
 * All the departments, four to a row. Each card is one link to the department's page: its photo under
 * the ink veil, its name with how many doctors and services it has, and a big arrow.
 */
function AllDepartments() {
  const carry = useCarry();
  const { locale } = useSite();
  const d = departmentsDictionaries[locale];
  const root = useRef<HTMLElement>(null);
  useListReveal(root, ".dep__item", locale);

  return (
    <section className="dep sec" id="list" ref={root}>
      <SecHead index="01" label={d.list.eyebrow} lines={d.list.lines} />
      <ul className="dep__grid">
        {d.items.map((it) => {
          const doctors = teamOf(locale, it.slug).length;
          return (
            <li className="dep__item" key={it.slug}>
              <a className="dep__card" href={`/${locale}/departments/${it.slug}`} {...carry}>
                <div className="dep__ph" data-carry="" style={{ "--at": DEPARTMENT_FOCUS[it.slug] } as React.CSSProperties}>
                  <Photo src={DEPARTMENT_IMAGES[it.slug]} sizes="(max-width: 599px) 100vw, (max-width: 1099px) 50vw, 25vw" />
                  <span className="dep__shade" aria-hidden />
                </div>
                <div className="dep__foot">
                  <div>
                    <h3 className="dep__name">{it.name}</h3>
                    <p className="dep__n">
                      {doctors > 0 && <span>{countOf("doctors", doctors, locale)}</span>}
                      <span>{countOf("services", it.services.length, locale)}</span>
                    </p>
                  </div>
                  <Go />
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Find a doctor (site map: Departments › Find a Doctor, direct search entry): every listed doctor, by name or specialty. */
function FindDoctor() {
  const { locale } = useSite();
  return (
    <section className="fdoc" id="find-doctor">
      <DoctorList doctors={directory(locale)} search />
    </section>
  );
}

/** A short close: who to call when unsure. */
function Help() {
  const { locale } = useSite();
  const d = departmentsDictionaries[locale];
  return (
    <section className="dhelp sec" id="help">
      <div className="dhelp__in">
        <div>
          <BrandLabel index="03">{d.help.eyebrow}</BrandLabel>
          <Title lines={d.help.lines} className="h2" />
        </div>
        <div className="dhelp__side" data-reveal="">
          <p>{d.help.text}</p>
          <a className="tlink dhelp__call" href={`tel:${d.tel}`}>
            <Icon name="phone" size={18} />
            {d.help.call}
          </a>
        </div>
      </div>
    </section>
  );
}

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const d = departmentsDictionaries[locale];
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab dp" id="top">
        <PageBanner crumb={d.title} title={d.banner.title} lead={d.banner.lead} image={DEPARTMENT_IMAGES.banner} />
        <AllDepartments />
        <FindDoctor />
        <Help />
      </main>
      <Footer />
    </>
  );
}

/** The Departments page (site map: Departments): the banner, all the departments, Find a doctor, and who to call. */
export default function DepartmentsShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/departments" />
      <Body />
    </SiteProvider>
  );
}
