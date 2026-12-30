"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Locale } from "@/lib/content";
import { portfolioDictionaries, portfolioOf, type Portfolio } from "@/lib/portfolio";
import { FIND_IMAGES, HERO_IMAGES, SERVICE_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { pad, SecHead } from "../about/parts";
import { PodcastsArchive } from "../media/archives/Podcasts";
import { useMedia } from "../media/parts";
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

/** On the Achievements page's cards: a large photo, the year and the title in a white corner. Photos stand in, never one already used by the services. */
function Achievements({ p, index }: Part) {
  const t = portfolioDictionaries[useSite().locale].achievements;
  const photos = [SERVICE_IMAGES[4], FIND_IMAGES[0], HERO_IMAGES[2], SERVICE_IMAGES[3], SERVICE_IMAGES[2], HERO_IMAGES[1]].filter((src) => !p.services.some((s) => s.photo.src === src));
  return (
    <section className="sec ax" id="achievements">
      <SecHead index={index} label={t.label} lines={t.lines} />
      <ul>
        {p.achievements.map((a, i) => (
          <li key={a.title}>
            <article>
              <span className="ax__pic" data-reveal="">
                <Photo src={photos[i % photos.length]} sizes="(max-width: 899px) 100vw, 50vw" />
              </span>
              <div className="ax__cut">
                <p>{a.year}</p>
                <h3>
                  <span className="ax__bar" aria-hidden />
                  <span>{a.title}</span>
                </h3>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Body({ slug }: { slug: string }) {
  const { ready, setReady, locale } = useSite();
  const root = useRef<HTMLElement>(null);
  const p = useMemo(() => portfolioOf(locale, slug)!, [locale, slug]);
  useEffect(() => setReady(true), [setReady]);
  useReveals(root, ready);

  // The Media page's own section, full: the articles on the doctor's subject first, then the newest.
  const articles = [...new Set([...p.articles, ...useMedia().articles.items.map((x) => x.slug)])].slice(0, 5);
  // Numbered from the first section under the opening, as on the homepage.
  let n = 0;
  const next = () => pad(++n);
  return (
    <>
      <main ref={root} className="ab mh dp dr" id="top">
        <Hero p={p} />
        <Services p={p} index={next()} />
        {p.achievements.length > 0 && <Achievements p={p} index={next()} />}
        <Research index={next()} only={articles} />
        <PodcastsArchive index={[next(), next()]} label={portfolioDictionaries[locale].podcasts} />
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
