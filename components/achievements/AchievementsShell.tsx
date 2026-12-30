"use client";

import "./achievements-page.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import type { Locale } from "@/lib/content";
import { achievements, achievementsDictionaries, CATEGORIES, yearFigures, type Category } from "@/lib/achievements";
import { ACHIEVEMENT_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import { useFlipList, useListReveal } from "../media/parts";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Icon } from "../icons";
import { Cta, Photo } from "../ui";
import { Curtain, PageBanner, SecHead } from "../about/parts";

function useAchievements() {
  const { locale } = useSite();
  return { a: achievementsDictionaries[locale], items: useMemo(() => achievements(locale), [locale]) };
}

/** How many achievements show at first, and how many Show more adds: three rows. */
const STEP = 6;
/** How many certificates show before Show all: one row. */
const CERTS = 4;

/**
 * 01: the achievements, newest first, two large photos to a row (Bayan's pick 1J).
 * Six at a time, by kind and by year, so the page stays short however many there
 * are. They become links once the story pages exist.
 */
function All() {
  const { a, items } = useAchievements();
  const [cat, setCat] = useState<Category | "all">("all");
  const [year, setYear] = useState(0); // 0: every year
  const [limit, setLimit] = useState(STEP);
  const scope = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const key = `${cat}-${year}-${limit}`;
  const change = useFlipList(list, key);
  useListReveal(scope, "[data-item]", key);

  const of = (c: Category | "all", y: number) => items.filter((x) => (c === "all" || x.cat === c) && (!y || x.year === y));
  const found = of(cat, year);
  const shown = found.slice(0, limit);
  const years = [...new Set(items.map((x) => x.year))];
  const choose = (c: Category | "all", y: number) => {
    if (c === cat && y === year) return;
    const keep = new Set(of(c, y).slice(0, STEP).map((x) => x.slug));
    change(
      () => {
        setCat(c);
        setYear(y);
        setLimit(STEP);
      },
      Array.from(list.current?.children ?? []).filter((li) => !keep.has((li as HTMLElement).dataset.slug!)),
    );
  };

  return (
    <section className="ac-all" id="all" ref={scope}>
      <div className="ac-all__head">
        <SecHead index="01" label={a.all.label} lines={a.all.lines}>
          <div className="ac-kinds" role="group" aria-label={a.all.filter}>
            {(["all", ...CATEGORIES] as const).map((c) => (
              <button key={c} type="button" aria-pressed={c === cat} disabled={c !== cat && !of(c, year).length} onClick={() => choose(c, year)}>
                {a.cats[c]} <small>{of(c, year).length}</small>
              </button>
            ))}
            <span className="ac-year" data-on={year > 0 || undefined}>
              <select value={year} onChange={(e) => choose(of(cat, Number(e.target.value)).length ? cat : "all", Number(e.target.value))} aria-label={a.all.year}>
                <option value={0}>{a.all.years}</option>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <Icon name="chevron-down" size={18} />
            </span>
          </div>
        </SecHead>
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
      <div className="ac-more" data-end={shown.length === found.length || undefined}>
        {shown.length < found.length && (
          <Cta type="button" reveal="none" onClick={() => change(() => setLimit((n) => n + STEP))}>
            {a.all.more}
          </Cta>
        )}
        <p aria-live="polite">{a.all.count(shown.length, found.length)}</p>
      </div>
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

/** 03: the certificates, four to a row, the site's thin green frame behind each (pick 3E). The newest four show; Show all opens the rest in place. A plain stand-in until the scans arrive: put each scan in place of .ac-sheet, whole, never cropped. */
function Certificates() {
  const { a, items } = useAchievements();
  const [open, setOpen] = useState(false);
  const certs = items.filter((x) => x.cat === "cert");
  useEffect(() => {
    ScrollTrigger.refresh(); // the closing section below has moved
  }, [open]);
  return (
    <section className="sec ac-cert" id="recognitions">
      <SecHead index="03" label={a.rec.label} lines={a.rec.lines}>
        {certs.length > CERTS && (
          <Cta type="button" reveal="none" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? a.rec.fewer : a.rec.all}
          </Cta>
        )}
      </SecHead>
      <ul>
        {certs.slice(0, open ? undefined : CERTS).map((x, i) => (
            <li key={x.slug} {...(i < CERTS ? { "data-reveal": "" } : { "data-new": "" })}>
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
