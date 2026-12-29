"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Locale } from "@/lib/content";
import { portfolioDictionaries, portfolioOf, type Portfolio } from "@/lib/portfolio";
import { DEPARTMENT_IMAGES, FIND_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { pad, SecHead } from "../about/parts";
import { Podcasts } from "../media/hub/Podcasts";
import { Research } from "../media/hub/Research";
import { useEntrance } from "../media/hub/shared";
import { Photo } from "../ui";
import { Hero } from "./Hero";
import "../departments/department-page.css";
import "../media/hub/hub.css";
import "./doctor-page.css";

/** What people come to this doctor for: the department page's cards, on light blue. Each leads to booking with this doctor. */
function Services({ p, index }: { p: Portfolio; index: string }) {
  const { locale } = useSite();
  const t = portfolioDictionaries[locale].services;
  const root = useRef<HTMLElement>(null);
  useEntrance(root, (tl, q) => {
    tl.from(q(".ds__ph"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut", stagger: 0.12 })
      .from(q(".ds__ph .photo__in"), { scale: 1.35, duration: 1.8, stagger: 0.12 }, 0.3)
      .from(q(".ds__sq"), { scale: 0, stagger: 0.12, duration: 0.9 }, 0.9)
      .from(q(".ds__card :is(h3, p)"), { y: 26, autoAlpha: 0, stagger: 0.05 }, 0.8);
  });
  return (
    <section className="sec ds dr__srv" id="services" data-n="3" ref={root}>
      <SecHead index={index} label={t.label} lines={t.lines} />
      <ul className="ds__grid">
        {p.services.map((s) => (
          <li key={s.name}>
            <a className="ds__card" href={`/${locale}?doctor=${p.doctor.slug}#book`} style={{ "--at": s.photo.at } as React.CSSProperties}>
              <span className="ds__ph">
                <span className="ds__cut">
                  <Photo src={s.photo.src} sizes="(max-width: 699px) 100vw, 33vw" />
                </span>
              </span>
              <span className="ds__sq" aria-hidden>
                <svg viewBox="0 0 24 24">
                  <path d="M3 12h18M14 5l7 7-7 7" />
                </svg>
              </span>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The years on one line, drawn from the start as it comes into view. */
function Achievements({ p, index }: { p: Portfolio; index: string }) {
  const { locale, rtl } = useSite();
  const t = portfolioDictionaries[locale].achievements;
  const root = useRef<HTMLElement>(null);
  useEntrance(
    root,
    (tl, q) => {
      const from = { scaleX: 0, transformOrigin: rtl ? "100% 50%" : "0% 50%" };
      tl.from(q(".dr__line"), { ...from, duration: 1.8, ease: "expo.inOut" })
        .from(q(".dr__tick"), { ...from, stagger: 0.16, duration: 0.9 }, 0.5)
        .from(q("li > :not(.dr__tick)"), { y: 40, autoAlpha: 0, stagger: 0.06 }, 0.6);
    },
    "top 70%",
  );
  return (
    <section className="sec dr__ach" id="achievements" ref={root}>
      <SecHead index={index} label={t.label} lines={t.lines} />
      <div className="dr__years">
        <span className="dr__line" aria-hidden />
        <ol style={{ "--n": Math.min(p.achievements.length, 4) } as React.CSSProperties}>
          {p.achievements.map((a) => (
            <li key={a.title}>
              <span className="dr__tick" aria-hidden />
              <p className="dr__year">{a.year}</p>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Body({ slug }: { slug: string }) {
  const { ready, setReady, locale } = useSite();
  const root = useRef<HTMLElement>(null);
  const p = useMemo(() => portfolioOf(locale, slug)!, [locale, slug]);
  const t = portfolioDictionaries[locale];
  useEffect(() => setReady(true), [setReady]);
  useReveals(root, ready);

  let n = 1;
  const next = () => pad(++n);
  // The podcasts' photo is never one of the service cards'.
  const cover = [DEPARTMENT_IMAGES.outpatient, FIND_IMAGES[0]].find((src) => p.services.every((s) => s.photo.src !== src));
  const podcasts = () => p.episodes.length > 0 && <Podcasts index={next()} only={p.episodes} head={t.podcasts} cover={cover} />;
  const research = () => p.articles.length > 0 && <Research index={next()} only={p.articles} head={t.articles} />;
  const milestones = p.achievements.length > 0;
  return (
    <>
      <main ref={root} className="ab dp dr" id="top">
        <Hero p={p} />
        <Services p={p} index={next()} />
        {milestones && <Achievements p={p} index={next()} />}
        {/* White and light blue take turns: the articles stand on light blue, so without achievements the podcasts go first. */}
        <div className="mh">
          {milestones ? research() : podcasts()}
          {milestones ? podcasts() : research()}
        </div>
        <LetsConnect index={next()} />
      </main>
      <Footer />
    </>
  );
}

/**
 * A doctor's own page (site map: Doctors › Portfolio). A part the hospital has
 * not sent yet (FACTS in lib/portfolio.ts) leaves its section out.
 */
export default function DoctorShell({ locale, slug }: { locale: Locale; slug: string }) {
  return (
    <SiteProvider locale={locale}>
      <Header solid current="/departments" />
      <Body slug={slug} />
    </SiteProvider>
  );
}
