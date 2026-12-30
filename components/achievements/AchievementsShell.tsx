"use client";

import "./achievements-page.css";
import { useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/content";
import { achievements, achievementsDictionaries, CATEGORIES, yearFigures, type Category } from "@/lib/achievements";
import { ACHIEVEMENT_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import { useFlipList, useListReveal } from "../media/parts";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Photo } from "../ui";
import { Curtain, PageBanner, SecHead } from "../about/parts";

function useAchievements() {
  const { locale } = useSite();
  return { a: achievementsDictionaries[locale], items: useMemo(() => achievements(locale), [locale]) };
}

/** 01: every achievement, newest first, two large photos to a row (Bayan's pick 1J). One left over takes the full width. They become links once the story pages exist. */
function All() {
  const { a, items } = useAchievements();
  const [cat, setCat] = useState<Category | "all">("all");
  const scope = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const change = useFlipList(list, cat);
  useListReveal(scope, "[data-item]", cat);

  const of = (c: Category | "all") => items.filter((x) => c === "all" || x.cat === c);
  const shown = of(cat);
  const choose = (c: Category | "all") => {
    if (c === cat) return;
    const keep = new Set(of(c).map((x) => x.slug));
    change(
      () => setCat(c),
      Array.from(list.current?.children ?? []).filter((li) => !keep.has((li as HTMLElement).dataset.slug!)),
    );
  };

  return (
    <section className="ac-all" id="all" ref={scope}>
      <div className="ac-all__head">
        <SecHead index="01" label={a.all.label} lines={a.all.lines}>
          <div className="ac-kinds" role="group" aria-label={a.all.filter}>
            {(["all", ...CATEGORIES] as const).map((c) => (
              <button key={c} type="button" aria-pressed={c === cat} onClick={() => choose(c)}>
                {a.cats[c]} <small>{of(c).length}</small>
              </button>
            ))}
          </div>
        </SecHead>
        <p className="sr-only" aria-live="polite">
          {a.all.count(shown.length)}
        </p>
      </div>
      <ul className="ac-grid" ref={list}>
        {shown.map((x) => (
          <li key={x.slug} data-slug={x.slug} data-flip-id={x.slug}>
            <article data-item="">
              <div className="ac-pic">
                <Photo src={ACHIEVEMENT_IMAGES.items[x.slug]} sizes="(max-width: 899px) 100vw, 50vw" />
              </div>
              <div className="ac-cut">
                <p>{x.year}</p>
                <h3>
                  <span className="ac-bar" aria-hidden />
                  <span>{x.title}</span>
                </h3>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 02: a year in numbers, white boxes along the foot of a wide photo (pick 2D). Takes any number, four to a row. */
function Numbers() {
  const { locale } = useSite();
  const { a } = useAchievements();
  return (
    <section className="ac-num" id="statistics">
      <div className="ac-num__photo" data-parallax="">
        <Photo src={ACHIEVEMENT_IMAGES.numbers} sizes="100vw" />
        <span className="ac-num__veil" />
      </div>
      <SecHead index="02" label={a.stats.label} lines={a.stats.lines} />
      <dl>
        {yearFigures(locale).map((x) => (
          <div key={x.label} data-reveal="">
            <dt>{x.label}</dt>
            <dd dir="ltr">
              {x.value.toLocaleString("en-US")}
              {x.unit}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** 03: the certificates, four to a row, the site's thin green frame behind each (pick 3E). A plain stand-in until the scans arrive: put each scan in place of .ac-sheet, whole, never cropped. */
function Certificates() {
  const { a, items } = useAchievements();
  return (
    <section className="sec ac-cert" id="recognitions">
      <SecHead index="03" label={a.rec.label} lines={a.rec.lines} />
      <ul>
        {items
          .filter((x) => x.cat === "cert")
          .map((x) => (
            <li key={x.slug} data-reveal="">
              <div className="ac-cert__box" aria-hidden>
                <div className="ac-sheet">
                  <div>
                    <small>{a.rec.sample}</small>
                    <b>{a.rec.certificate}</b>
                    <p>{x.title}</p>
                    <i />
                    <i />
                    <span />
                  </div>
                </div>
              </div>
              <h3>{x.title}</h3>
              <p>{x.year}</p>
            </li>
          ))}
      </ul>
    </section>
  );
}

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();
  const { a } = useAchievements();
  useReveals(root, ready);
  return (
    <>
      <main ref={root} className="ab ac" id="top">
        <PageBanner crumb={a.title} image={ACHIEVEMENT_IMAGES.banner} />
        <All />
        <Numbers />
        <Certificates />
        <LetsConnect index="04" />
      </main>
      <Footer />
    </>
  );
}

/** The Achievements page (site map: Achievements): all of them by kind, a year in numbers, and the certificates. */
export default function AchievementsShell({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/achievements" />
      <Body />
    </SiteProvider>
  );
}
