"use client";

import "./achievements-page.css";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/lib/content";
import { achievements, achievementsDictionaries, PAGE_PATHS, PAGES, yearFigures, type Achievement, type AchievementsPage, type Category } from "@/lib/achievements";
import { ACHIEVEMENT_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import { useFlipList, useListReveal } from "../media/parts";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Icon } from "../icons";
import Select from "../Select";
import { Cta, Photo } from "../ui";
import { Curtain, PageBanner, SecHead } from "../about/parts";

/** How many a page holds (on phones: how many Show more adds): three rows of stories, two of certificates. */
const STEP: Record<AchievementsPage, number> = { stories: 6, certificates: 8 };

const PHONE = "(max-width: 899px)";
const onPhone = (fn: () => void) => {
  const mq = matchMedia(PHONE);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
const usePhone = () =>
  useSyncExternalStore(
    onPhone,
    () => matchMedia(PHONE).matches,
    () => false,
  );

/** The page numbers to offer: the first, the last and those around the current one; 0 stands for a gap. */
function pageList(at: number, last: number) {
  const near = Array.from({ length: last }, (_, i) => i + 1).filter((n) => n === 1 || n === last || Math.abs(n - at) <= 1);
  return near.flatMap((n, i) => (i && n - near[i - 1] > 1 ? [0, n] : [n]));
}

function Pager({ at, last, onGo }: { at: number; last: number; onGo: (n: number) => void }) {
  const { all } = achievementsDictionaries[useSite().locale];
  return (
    <nav className="ac-pager" aria-label={all.pages}>
      <button type="button" aria-label={all.prev} disabled={at === 1} onClick={() => onGo(at - 1)}>
        <Icon name="chevron-left" size={22} />
      </button>
      {pageList(at, last).map((n, i) =>
        n ? (
          <button key={n} type="button" aria-label={`${all.page} ${n}`} aria-current={n === at ? "page" : undefined} onClick={() => onGo(n)}>
            {n}
          </button>
        ) : (
          <span key={`gap-${i}`} aria-hidden>
            …
          </span>
        ),
      )}
      <button type="button" aria-label={all.next} disabled={at === last} onClick={() => onGo(at + 1)}>
        <Icon name="chevron-right" size={22} />
      </button>
    </nav>
  );
}

/** The year in numbers: one slim row of figures standing on the banner's foot, so the photos below still come early. */
function Numbers() {
  const { locale } = useSite();
  const { stats } = achievementsDictionaries[locale];
  return (
    <section className="ac-num" id="statistics" aria-labelledby="ac-num">
      <div className="ac-num__in" data-reveal="">
        <h2 id="ac-num">{stats.title}</h2>
        <dl>
          {yearFigures(locale).map((x) => (
            <div key={x.label}>
              <dt>{x.label}</dt>
              <dd dir="ltr">
                {x.value.toLocaleString("en-US")}
                {x.unit}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** A story: a large photo, its words in a white corner cut out of it (Bayan's pick 1J). It opens the story. */
function Story({ item }: { item: Achievement }) {
  const { locale } = useSite();
  return (
    <article data-item="">
      <a href={`/${locale}${PAGE_PATHS.stories}/${item.slug}`}>
      <div className="ac-pic">
        <Photo src={ACHIEVEMENT_IMAGES.items[item.slug]} sizes="(max-width: 899px) 100vw, 50vw" />
      </div>
      <div className="ac-cut">
        <p>{item.year}</p>
        <h3>
          <span className="ac-bar" aria-hidden />
          <span>{item.title}</span>
        </h3>
      </div>
      </a>
    </article>
  );
}

/** A certificate, the site's thin green frame behind it (pick 3E). A plain stand-in until the scans arrive: put each scan in place of .ac-sheet, whole, never cropped. */
function Certificate({ item }: { item: Achievement }) {
  const { rec } = achievementsDictionaries[useSite().locale];
  return (
    <article data-item="">
      <div className="ac-cert__box" aria-hidden>
        <div className="ac-sheet">
          <div>
            <small>{rec.sample}</small>
            <b>{item.cat === "award" ? rec.award : rec.certificate}</b>
            <p>{item.title}</p>
            <i />
            <i />
            <span />
          </div>
        </div>
      </div>
      <h3>{item.title}</h3>
      <p>{item.year}</p>
    </article>
  );
}

/** 01: everything the page holds, newest first, by kind and by year, on numbered pages (on phones, Show more), so it stays short however many there are. */
function All({ page }: { page: AchievementsPage }) {
  const { locale, scrollTo } = useSite();
  const phone = usePhone();
  const a = achievementsDictionaries[locale];
  const kinds: readonly Category[] = PAGES[page];
  const items = useMemo(() => achievements(locale).filter((x) => (PAGES[page] as readonly Category[]).includes(x.cat)), [locale, page]);
  const step = STEP[page];
  const [cat, setCat] = useState<Category | "all">("all");
  const [year, setYear] = useState(0); // 0: every year
  const [at, setAt] = useState(1);
  const scope = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const key = `${cat}-${year}-${at}-${phone}`;
  const change = useFlipList(list, key);
  useListReveal(scope, "[data-item]", key);

  const of = (c: Category | "all", y: number) => items.filter((x) => (c === "all" || x.cat === c) && (!y || x.year === y));
  const found = of(cat, year);
  const last = Math.ceil(found.length / step);
  const shown = found.slice(phone ? 0 : (at - 1) * step, at * step);
  const years = [...new Set(items.map((x) => x.year))];
  const choose = (c: Category | "all", y: number) => {
    if (c === cat && y === year) return;
    const keep = new Set(of(c, y).slice(0, step).map((x) => x.slug));
    change(
      () => {
        setCat(c);
        setYear(y);
        setAt(1);
      },
      Array.from(list.current?.children ?? []).filter((li) => !keep.has((li as HTMLElement).dataset.slug!)),
    );
  };
  const go = (n: number) => {
    if (n === at) return;
    change(() => setAt(n), Array.from(list.current?.children ?? []));
    scrollTo(scope.current!.getBoundingClientRect().top + window.scrollY - 40, { duration: 0.9 });
  };
  const head = page === "stories" ? a.all : a.rec;

  return (
    <section className="ac-all" id="all" data-page={page} ref={scope}>
      <div className="ac-all__head">
        <SecHead index="01" label={head.label} lines={head.lines}>
          <div className="ac-kinds" role="group" aria-label={a.all.filter}>
            {(["all", ...kinds] as const).map((c) => (
              <button key={c} type="button" aria-pressed={c === cat} disabled={c !== cat && !of(c, year).length} onClick={() => choose(c, year)}>
                {a.cats[c]} <small>{of(c, year).length}</small>
              </button>
            ))}
            <span className="ac-year" data-on={year > 0 || undefined}>
              <Select
                value={String(year)}
                min={150}
                options={[{ value: "0", label: a.all.years }, ...years.map((y) => ({ value: String(y), label: String(y) }))]}
                onChange={(v) => choose(of(cat, Number(v)).length ? cat : "all", Number(v))}
                aria-label={a.all.year}
              />
            </span>
          </div>
        </SecHead>
      </div>
      <ul className={page === "stories" ? "ac-grid" : "ac-cert"} ref={list}>
        {shown.map((x) => (
          <li key={x.slug} data-slug={x.slug} data-flip-id={x.slug}>
            {page === "stories" ? <Story item={x} /> : <Certificate item={x} />}
          </li>
        ))}
      </ul>
      {last > 1 && (!phone || at < last) && (
        <div className="ac-more">
          {phone ? (
            <Cta type="button" reveal="none" onClick={() => change(() => setAt(at + 1))}>
              {a.all.more}
            </Cta>
          ) : (
            <Pager at={at} last={last} onGo={go} />
          )}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {a.all.count(shown.length, found.length)}
      </p>
    </section>
  );
}

function Body({ page }: { page: AchievementsPage }) {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const a = achievementsDictionaries[locale];
  useReveals(root, ready);
  return (
    <>
      <main ref={root} className="ab ac" id="top">
        <PageBanner crumb={a.pages[page]} image={ACHIEVEMENT_IMAGES.banner} parent={{ label: a.title, href: `/${locale}/achievements` }} />
        {page === "stories" && <Numbers />}
        <All page={page} />
        <LetsConnect index="02" />
      </main>
      <Footer />
    </>
  );
}

/** The two Achievements pages (site map: Achievements): Success stories with the year's numbers, and Certificates & recognitions. */
export default function AchievementsShell({ locale, page }: { locale: Locale; page: AchievementsPage }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/achievements" />
      <Body page={page} />
    </SiteProvider>
  );
}
