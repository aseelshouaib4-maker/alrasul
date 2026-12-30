"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Locale } from "@/lib/content";
import { portfolioDictionaries, portfolioOf, type Portfolio } from "@/lib/portfolio";
import { FIND_IMAGES, SERVICE_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { pad, SecHead } from "../about/parts";
import { Podcasts } from "../media/hub/Podcasts";
import { Research } from "../media/hub/Research";
import { Photo } from "../ui";
import { Hero } from "./Hero";
import "../departments/department-page.css";
import "../media/hub/hub.css";
import "./doctor-page.css";

type Part = { p: Portfolio; index: string };

/** What people come to this doctor for, on the department page's cards; a card opens that department. */
function Services({ p, index }: Part) {
  const { locale } = useSite();
  const t = portfolioDictionaries[locale].services;
  return (
    <section className="sec ds" id="services" data-n="3">
      <SecHead index={index} label={t.label} lines={t.lines} />
      <ul className="ds__grid">
        {p.services.map((s) => (
          <li key={s.name} data-reveal="">
            <a className="ds__card" href={`/${locale}/departments/${p.department}`}>
              <span className="ds__ph" style={{ "--at": s.photo.at } as React.CSSProperties}>
                <span className="ds__cut">
                  <Photo src={s.photo.src} sizes="(max-width: 699px) 100vw, 33vw" />
                </span>
              </span>
              <span className="ds__sq" aria-hidden>
                <svg viewBox="0 0 24 24">
                  <path d="M3 12h17M13 5l7 7-7 7" />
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

/** A year and a title each, beside a photo in the site's white mount. */
function Achievements({ p, index }: Part) {
  const t = portfolioDictionaries[useSite().locale].achievements;
  return (
    <section className="sec ax" id="achievements">
      <div className="ax__art" aria-hidden>
        <span className="ax__dots" />
        <span className="ax__block" />
        <span className="ax__mount" data-reveal="">
          <span>
            <Photo src={SERVICE_IMAGES[4]} sizes="(max-width: 899px) 90vw, 40vw" />
          </span>
        </span>
        <span className="ax__frame" />
      </div>
      <div>
        <SecHead index={index} label={t.label} lines={t.lines} />
        <ol>
          {p.achievements.map((a) => (
            <li key={a.title} data-reveal="">
              <span>{a.year}</span>
              <h3>{a.title}</h3>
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
  useEffect(() => setReady(true), [setReady]);
  useReveals(root, ready);

  const t = portfolioDictionaries[locale];
  // Numbered from the first section under the opening, as on the homepage.
  let n = 0;
  const next = () => pad(++n);
  return (
    <>
      <main ref={root} className="ab mh dp dr" id="top">
        <Hero p={p} />
        <Services p={p} index={next()} />
        {p.achievements.length > 0 && <Achievements p={p} index={next()} />}
        <Research index={next()} only={p.articles} head={t.articles} />
        <Podcasts index={next()} only={p.episodes} head={t.podcasts} cover={FIND_IMAGES[0]} />
        <LetsConnect index={next()} />
      </main>
      <Footer />
    </>
  );
}

/**
 * A doctor's own page (site map: Doctors › Portfolio). Achievements the hospital
 * has not sent yet (FACTS in lib/portfolio.ts) leave their section out.
 */
export default function DoctorShell({ locale, slug }: { locale: Locale; slug: string }) {
  return (
    <SiteProvider locale={locale}>
      <Header solid current="/departments" />
      <Body slug={slug} />
    </SiteProvider>
  );
}
