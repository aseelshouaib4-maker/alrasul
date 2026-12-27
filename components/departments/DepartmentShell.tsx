"use client";

import { useEffect, useRef } from "react";
import type { Locale } from "@/lib/content";
import { departmentsDictionaries, type Department, type DepartmentSlug } from "@/lib/departments";
import { specialtiesOf, teamOf } from "@/lib/directory";
import { DEPARTMENT_IMAGES, OPENING_FOCUS } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Cta, Photo } from "../ui";
import { SecHead, useAbout } from "../about/parts";
import { DoctorList } from "./DoctorList";
import { Services } from "./Services";
import { Go, land, useCarry } from "./parts";

/** The foot of the opening has two designs: true, the page steps up under the photo in straight blocks; false, the earlier waves. */
const STEPPED_FOOT: boolean = true;

/** What joins the opening to the page under it. */
const Foot = () =>
  STEPPED_FOOT ? (
    <svg className="dh__waves dh__steps" viewBox="0 0 28 3" preserveAspectRatio="none" aria-hidden>
      <rect fill="var(--green)" x="24" y="0" width="4" height="1.6" />
      <rect fill="var(--turquoise)" x="15" y="1.2" width="9" height="0.4" />
      <rect fill="var(--white)" x="15" y="1.55" width="13" height="1.6" />
    </svg>
  ) : (
    <svg className="dh__waves" viewBox="0 0 1440 240" preserveAspectRatio="none" aria-hidden>
      <path fill="var(--turquoise)" d="M0 44C150 2 330 8 520 70S880 196 1080 204S1330 214 1440 206V252H0Z" />
      <path fill="var(--green)" d="M0 176C130 160 240 84 400 86S700 168 900 204S1200 236 1440 240V252H0Z" />
      <path fill="var(--white)" d="M0 128C150 184 320 196 520 170S860 178 1040 160S1310 62 1440 56V252H0Z" />
    </svg>
  );

/**
 * How a department opens: not the inner pages' banner but a scene of its own.
 * Its photo fades into the guide's light tint, its name stands on the clear
 * side with the two things to do next, and at its foot the page steps up under
 * the photo, in the brand's two colours. The photo has just grown out of the card that was clicked;
 * the words and the foot come in by CSS, from the page's first moment.
 */
function Opening({ dept, doctors }: { dept: Department; doctors: boolean }) {
  const { locale } = useSite();
  const a = useAbout();
  const d = departmentsDictionaries[locale];
  const urgent = dept.slug === "emergency";

  return (
    <section className="dh" data-stepped={STEPPED_FOOT || undefined}>
      <div className="dh__photo" style={{ "--at": OPENING_FOCUS[dept.slug] } as React.CSSProperties} aria-hidden>
        <div className="dh__fade">
          <Photo src={DEPARTMENT_IMAGES[dept.slug]} sizes="(max-width: 899px) 100vw, 75vw" priority />
        </div>
      </div>
      <div className="dh__in">
        <nav className="dh__crumbs" aria-label={a.common.breadcrumb}>
          <ol>
            <li>
              <a href={`/${locale}`}>{a.common.home}</a>
            </li>
            <li>
              <a href={`/${locale}/departments`}>{d.title}</a>
            </li>
          </ol>
        </nav>
        <h1 className="dh__title">{dept.name}</h1>
        <p className="dh__lead">{dept.text}</p>
        <div className="dh__acts">
          <Cta href={urgent ? `tel:${d.tel}` : `/${locale}#book`} reveal="none">
            {urgent ? d.page.call : d.find.book}
          </Cta>
          <Cta href={doctors ? "#doctors" : "#services"} reveal="none">
            {doctors ? d.page.ourDoctors : d.page.ourServices}
          </Cta>
        </div>
      </div>
      <Foot />
    </section>
  );
}

function Body({ slug }: { slug: DepartmentSlug }) {
  const { ready, setReady, locale } = useSite();
  const root = useRef<HTMLElement>(null);
  const d = departmentsDictionaries[locale];
  const at = d.items.findIndex((it) => it.slug === slug);
  const dept = d.items[at];
  const next = d.items[(at + 1) % d.items.length];
  const team = teamOf(locale, slug);
  const carry = useCarry();
  useEffect(() => {
    setReady(true);
    land();
  }, [setReady]);
  useReveals(root, ready);

  return (
    <>
      <main ref={root} className="ab dp" id="top">
        <Opening dept={dept} doctors={team.length > 0} />
        {team.length > 0 && (
          <section className="sec" id="doctors">
            <SecHead index="01" label={d.page.doctors} lines={d.page.doctorsLines} className="docs__head" />
            <DoctorList doctors={team} specialties={specialtiesOf(locale, slug)} />
          </section>
        )}
        <Services dept={dept} index={team.length ? "02" : "01"} />
        {!team.length && (
          <section className="sec dnone" id="doctors">
            <p>{d.page.noDoctors}</p>
            <a className="tlink" href={`/${locale}/departments#find-doctor`}>
              {d.page.findOther}
            </a>
          </section>
        )}
        <a className="dnext" href={`/${locale}/departments/${next.slug}`} {...carry}>
          <span className="dnext__text">
            <span className="dnext__label">{d.page.next}</span>
            <span className="dnext__name">{next.name}</span>
            <Go />
          </span>
          <span className="dnext__ph" data-carry="">
            <Photo src={DEPARTMENT_IMAGES[next.slug]} sizes="50vw" />
          </span>
        </a>
        <LetsConnect index={team.length ? "03" : "02"} />
      </main>
      <Footer />
    </>
  );
}

/** A department's own page (site map: Departments › All Departments): its doctors, then its services, then the next department. */
export default function DepartmentShell({ locale, slug }: { locale: Locale; slug: DepartmentSlug }) {
  return (
    <SiteProvider locale={locale}>
      <Header current="/departments" />
      <Body slug={slug} />
    </SiteProvider>
  );
}
