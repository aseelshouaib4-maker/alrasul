"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Locale } from "@/lib/content";
import { portfolioDictionaries, portfolioOf, type Portfolio } from "@/lib/portfolio";
import { ARTICLE_PHOTOS, DEPARTMENT_IMAGES, FIND_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { pad, SecHead } from "../about/parts";
import { useDetailHref, useMedia, useMediaHref } from "../media/parts";
import { Photo } from "../ui";
import { Hero } from "./Hero";
import "./doctor-page.css";

type Part = { p: Portfolio; index: string };

/** What people come to this doctor for: a photo and its name. */
function Services({ p, index }: Part) {
  const t = portfolioDictionaries[useSite().locale].services;
  return (
    <section className="sec" id="services">
      <SecHead index={index} label={t.label} lines={t.lines} />
      <ul className="dr__three">
        {p.services.map((s) => (
          <li key={s.name} data-reveal="">
            <span className="dr__ph" style={{ "--at": s.photo.at } as React.CSSProperties}>
              <Photo src={s.photo.src} sizes="(max-width: 699px) 100vw, 30vw" />
            </span>
            <h3>{s.name}</h3>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Achievements({ p, index }: Part) {
  const t = portfolioDictionaries[useSite().locale].achievements;
  return (
    <section className="sec dr__ach" id="achievements">
      <SecHead index={index} label={t.label} lines={t.lines} />
      <ol>
        {p.achievements.map((a) => (
          <li key={a.title} data-reveal="">
            <span>{a.year}</span>
            <h3>{a.title}</h3>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Two articles and an episode on the doctor's subject; the rest is on the Media pages. */
function Reads({ p, index }: Part) {
  const t = portfolioDictionaries[useSite().locale].media;
  const m = useMedia();
  const detail = useDetailHref();
  const media = useMediaHref();
  // Articles whose photo is already on the page come last; the episode shows the podcast's team, not a guest.
  const taken = p.services.map((x) => x.photo.src);
  const free = (src: string) => !taken.includes(src);
  const articles = p.articles
    .flatMap((slug) => {
      const it = m.articles.items.find((x) => x.slug === slug);
      return it ? { kind: t.article, title: it.title, href: detail("articles", slug), src: ARTICLE_PHOTOS[slug] } : [];
    })
    .sort((x, y) => +free(y.src) - +free(x.src))
    .slice(0, 2);
  const ep = m.podcasts.items.find((x) => x.n === p.episodes[0]);
  const cover = [FIND_IMAGES[0], DEPARTMENT_IMAGES.outpatient].find((src) => free(src) && articles.every((x) => x.src !== src))!;
  const cards = [...articles, ...(ep ? [{ kind: t.podcast, title: ep.title, href: media("podcasts"), src: cover }] : [])];
  return (
    <section className="sec dr__reads" id="media" data-tint={!p.achievements.length || undefined}>
      <SecHead index={index} label={t.label} lines={t.lines} />
      <ul className="dr__three">
        {cards.map((x) => (
          <li key={x.title} data-reveal="">
            <a href={x.href}>
              <span className="dr__ph">
                <Photo src={x.src} sizes="(max-width: 699px) 100vw, 30vw" />
              </span>
              <span className="dr__kind">{x.kind}</span>
              <h3>{x.title}</h3>
            </a>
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

  let n = 1;
  const next = () => pad(++n);
  return (
    <>
      <main ref={root} className="ab dr" id="top">
        <Hero p={p} />
        <Services p={p} index={next()} />
        {p.achievements.length > 0 && <Achievements p={p} index={next()} />}
        <Reads p={p} index={next()} />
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
