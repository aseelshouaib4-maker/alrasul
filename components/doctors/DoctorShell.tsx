"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/content";
import { portfolioDictionaries, portfolioOf, type Portfolio } from "@/lib/portfolio";
import { DOCTOR_ZOOM, FIND_IMAGES, HERO_IMAGES, SERVICE_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { pad, SecHead } from "../about/parts";
import { COUNT, Player } from "../media/hub/Podcasts";
import { PlayMark, two, useEntrance } from "../media/hub/shared";
import { useMedia } from "../media/parts";
import { Research } from "../media/hub/Research";
import { LogoMark, Photo } from "../ui";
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
      <SecHead index={index} label={t.label} lines={[t.title(p.doctor.name)]} />
      <ul>
        {p.achievements.map((a, i) => (
          <li key={a.title} style={{ "--i": i } as React.CSSProperties}>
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

/** The episodes this doctor speaks in, as Media lists them, beside a cover of their own: the doctor's portrait and name. */
function Episodes({ p, index }: Part) {
  const { locale } = useSite();
  const m = useMedia();
  const t = portfolioDictionaries[locale].podcasts;
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  const { name, photo } = p.doctor;
  const near = DOCTOR_ZOOM[photo ?? ""]; // a portrait taken from further away comes closer
  useEntrance(root, (tl, q) => {
    tl.from(q(".mp__back"), { scaleY: 0, duration: 1.3, ease: "expo.inOut" })
      .from(q(".mp__photo"), { clipPath: "inset(0% 0% 0% 100%)", duration: 1.3, ease: "expo.inOut" }, 0.1)
      .from(q(".mp__name"), { y: 70, autoAlpha: 0 }, 0.9)
      .from(q(".mp__ep"), { y: 40, autoAlpha: 0, stagger: 0.09 }, 0.4);
  });
  return (
    <section className="sec mp" id="podcasts" ref={root}>
      <div className="mp__side">
        <SecHead index={index} label={t.label} lines={[t.title(name)]} />
        <ol>
          {p.episodes.map((ep, i) => (
            <li key={ep.n} className="mp__ep" data-on={i === at}>
              <button type="button" className="mp__row" aria-expanded={i === at} onClick={() => setAt(i === at ? -1 : i)}>
                <span className="mp__n" aria-label={`${m.podcasts.ep} ${ep.n}`}>
                  {two(ep.n)}
                </span>
                <span className="mp__what">
                  <b>{ep.title}</b>
                  <span>
                    <strong>{ep.guest}</strong>
                  </span>
                </span>
                <span className="mp__min">
                  {ep.minutes} {m.common.min}
                  <PlayMark />
                </span>
              </button>
              <div className="mp__fold" inert={i !== at}>
                <div>
                  <Player ep={ep} live={i === at} />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="mp__cover">
        <span className="mp__back" />
        <span className="mp__photo" style={{ "--at": photo ? "50% 18%" : "50% 40%", "--zoom": near?.zoom, "--from": near?.from } as React.CSSProperties}>
          <Photo src={photo ?? FIND_IMAGES[0]} sizes="(max-width: 899px) 100vw, 40vw" />
        </span>
        <div className="mp__name">
          <LogoMark height={30} />
          <div>
            <h3>{name}</h3>
            <p>{COUNT[locale](p.episodes.length)}</p>
          </div>
        </div>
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
        {p.papers.length > 0 && <Research index={next()} own={p.papers} head={{ label: t.papers.label, lines: [t.papers.title(p.doctor.name)] }} />}
        {p.episodes.length > 0 && <Episodes p={p} index={next()} />}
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
