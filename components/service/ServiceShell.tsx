"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/content";
import { departmentsDictionaries } from "@/lib/departments";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { serviceOf, servicePageWords, type Details } from "@/lib/servicePage";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { pad, SecHead } from "../about/parts";
import { DoctorList } from "../departments/DoctorList";
import { land, useCarry } from "../departments/parts";
import { BrandLabel, Cta, Photo } from "../ui";
import "../departments/department-page.css";
import "./service-page.css";

type Service = NonNullable<ReturnType<typeof serviceOf>>;

/** Opens as the department's page does: the photo, and a white card over its foot, here with the way to book. */
function Opening({ s }: { s: Service }) {
  const { locale, ready } = useSite();
  const root = useRef<HTMLElement>(null);
  const w = servicePageWords[locale];
  const d = departmentsDictionaries[locale];
  const carry = useCarry();

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap.from(q(".photo__in"), { scale: 1.12, duration: 2.2, ease: "expo.out" });
        gsap.from(q(".di__card > :not(.bl)"), { autoAlpha: 0, y: 24, duration: 1, ease: "expo.out", stagger: 0.06, delay: 0.1 });
        const scrollTrigger = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(q(".di__pic .photo"), { yPercent: 12, ease: "none", scrollTrigger });
        gsap.to(q(".di__card"), { y: -36, ease: "none", scrollTrigger });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="di" id="about" data-side="left" ref={root}>
      <div className="di__pic" style={{ "--at": s.photo.at } as React.CSSProperties} aria-hidden>
        <Photo src={s.photo.src} sizes="100vw" priority />
      </div>
      <div className="di__card">
        <BrandLabel index="01">{w.about}</BrandLabel>
        <h1 className="di__name">{s.name}</h1>
        <p className="di__line">{s.line}</p>
        {s.more?.text && <p className="di__text">{s.more.text}</p>}
        <div className="sv__acts">
          {s.by === "call" ? (
            <Cta reveal="none" href={`tel:${d.tel}`}>
              {d.page.call}
            </Cta>
          ) : s.by === "none" ? (
            <Cta reveal="none" href={`/${locale}/contact`}>
              {w.contact}
            </Cta>
          ) : (
            <Cta reveal="none" href={`/${locale}?service=${s.key}#book`}>
              {w.book}
            </Cta>
          )}
          <a className="tlink" href={`/${locale}/departments/${s.dept.slug}`} {...carry}>
            {s.dept.name}
          </a>
        </div>
      </div>
    </section>
  );
}

/** Before, during and after: the photo stays while the steps pass; the one in the middle of the screen is bright, and its photo and number show. */
function Visit({ steps, index }: { steps: NonNullable<Details["steps"]>; index: string }) {
  const { locale } = useSite();
  const w = servicePageWords[locale];
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);

  useEffect(() => {
    const els = [...root.current!.querySelectorAll("li")];
    // On a phone the photo takes the upper part of the screen: the line to cross is in the middle of what is left.
    const line = matchMedia("(max-width: 999px)").matches ? "-64% 0px -36% 0px" : "-50% 0px -50% 0px";
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(els.indexOf(e.target as HTMLLIElement))), { rootMargin: line });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="vis" id="visit" ref={root}>
      <div className="vis__pin" aria-hidden>
        {steps.map((s, i) => (
          <div key={s.when} className="vis__pic" data-on={on === i || undefined}>
            <Photo src={s.photo.src} sizes="(max-width: 999px) 100vw, 50vw" />
          </div>
        ))}
        <span className="vis__veil" />
        <p className="vis__no" key={on}>
          {pad(on + 1)}
        </p>
      </div>
      <div className="vis__side">
        <SecHead index={index} label={w.visit} lines={w.visitLines} />
        <ol>
          {steps.map((s, i) => (
            <li key={s.when} data-on={on === i || undefined}>
              <p className="vis__when">{s.when}</p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * Questions that fold, one open at a time, on light blue. The photo stands on
 * the far side as in the homepage's Find care: a white mount, a thin green frame
 * across it, and a dot field bleeding off the screen's edge.
 */
function Questions({ faqs, index }: { faqs: NonNullable<Details["faqs"]>; index: string }) {
  const { locale, rtl } = useSite();
  const root = useRef<HTMLElement>(null);
  const w = servicePageWords[locale];
  const [open, setOpen] = useState<number | null>(0);

  // They arrive in Find care's order: the mount opens from its leading edge, the frame lands across it, the dots fade up.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const toStart = rtl ? 1 : -1;
        gsap
          .timeline({ scrollTrigger: { trigger: q(".qs__art")[0], start: "top 80%", toggleActions: "play none none reverse" } })
          .fromTo(q(".qs__ph"), { clipPath: rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" }, 0)
          .fromTo(q(".qs__ph .photo__in"), { scale: 1.18 }, { scale: 1, duration: 1.9, ease: "expo.out" }, 0.2)
          .from(q(".qs__frame"), { xPercent: -8 * toStart, yPercent: 8, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 0.8)
          .from(q(".qs__dots"), { autoAlpha: 0, duration: 1.2, ease: "power2.out" }, 0.9);
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="sec qs" id="faqs" ref={root}>
      <div className="qs__side">
        <SecHead index={index} label={w.faqs} lines={w.faqLines} />
        <div data-reveal="">
          {faqs.items.map((x, i) => (
            <div className="qs__item" data-open={open === i || undefined} key={x.q}>
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`q${i}`} onClick={() => setOpen(open === i ? null : i)}>
                  {x.q}
                  <span className="qs__sign" aria-hidden />
                </button>
              </h3>
              <div className="qs__a" id={`q${i}`} inert={open !== i}>
                <p>{x.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="qs__art" style={{ "--at": faqs.photo.at } as React.CSSProperties} aria-hidden>
        <span className="qs__dots" />
        <div className="qs__ph">
          <div className="qs__in">
            <Photo src={faqs.photo.src} sizes="(max-width: 999px) 84vw, 32vw" />
          </div>
        </div>
        <span className="qs__frame" />
      </div>
    </section>
  );
}

function Body({ s }: { s: Service }) {
  const { ready, setReady, locale } = useSite();
  const root = useRef<HTMLElement>(null);
  const d = departmentsDictionaries[locale];
  useEffect(() => {
    setReady(true);
    land();
  }, [setReady]);
  useReveals(root, ready);

  const { steps, faqs } = s.more ?? {};
  let n = 1;
  const next = () => pad(++n);
  return (
    <>
      <main ref={root} className="ab dp sv" id="top">
        <Opening s={s} />
        {steps && <Visit steps={steps} index={next()} />}
        {s.team.length > 0 && (
          <section className="sec dd" id="doctors">
            <SecHead index={next()} label={d.page.doctors} lines={d.page.doctorsLines} className="docs__head" />
            <DoctorList doctors={s.team} specialties={s.roles} book={s.by !== "team"} />
          </section>
        )}
        {faqs && <Questions faqs={faqs} index={next()} />}
        <LetsConnect index={next()} />
      </main>
      <Footer />
    </>
  );
}

/**
 * A service's own page (site map: Departments › services): what it is and how
 * to book it, the visit step by step, its doctors, questions. A part the
 * hospital has not sent yet (lib/servicePage.ts) leaves its section out.
 */
export default function ServiceShell({ locale, dept, service }: { locale: Locale; dept: string; service: string }) {
  const s = serviceOf(locale, dept, service)!;
  return (
    <SiteProvider locale={locale}>
      <Header current="/departments" />
      <Body s={s} />
    </SiteProvider>
  );
}
