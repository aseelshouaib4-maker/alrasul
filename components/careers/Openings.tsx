"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { careersDictionaries, type Vacancy } from "@/lib/careers";
import { CAREERS_FOCUS, CAREERS_IMAGES } from "@/lib/testImages";
import { ScrollTrigger } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta, Lines, Photo } from "../ui";
import { Icon } from "../icons";
import { useListReveal } from "../media/parts";
import { JobArt } from "./jobArt";
import { RoleSheet } from "./Roles";
import { placeOf } from "../frames";
import { Pager, usePages } from "../pages";

const FIRST = 3;

/** One list flush with a single-colour photo, the most needed position on a dark block (client, 2026-12-26). `false` brings back the separate rows with a line drawing each. */
const LEAD: boolean = true;
/** The most needed position on ink. `false` (client, 2026-12-26): white like the rest, still the large one. */
const TOP_DARK: boolean = false;
/** The photo the section opens on. */
const OPENS_ON = "pharmacist";

/**
 * 02 · Open positions, as the client's reference: a tall photo, and beside it
 * one wide row per position with a line drawing, its name, a line about the
 * work and an arrow. The most needed comes first, then the newest. The photo is
 * that of the row pointed at. Three rows show; the button under them opens the
 * rest, the last of which is for whoever finds nothing on the list. The
 * previous design is Roles, kept: see JOBS_WITH_PHOTO in CareersShell.
 */
export function Openings({ items }: { items: Vacancy[] }) {
  const { locale, rtl, scrollTo } = useSite();
  const t = careersDictionaries[locale].jobs;
  const sorted = [...items].sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.posted.localeCompare(a.posted));
  const [all, setAll] = useState(false);
  const [seen, setSeen] = useState(LEAD && sorted.some((x) => x.slug === OPENS_ON) ? OPENS_ON : sorted[0]?.slug);
  // The row pointed at (or reached with the keyboard): it grows and turns light turquoise while the others make room.
  const [at, setAt] = useState<string | null>(null);
  const [open, setOpen] = useState<Vacancy | null>(null);
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const turned = useRef(false);
  // All of them, on a computer: three at a time, so the section stays one screen tall.
  const pages = usePages(list, sorted.length + 1, FIRST);
  const from = all ? pages.start : 0;
  const to = all ? pages.end : FIRST;
  useListReveal(root, LEAD ? ".op__list" : ".op__row", `${locale} ${all} ${from}`); // one piece rises as one piece

  // Opened, the first new row takes the focus; closed, the section comes back into view.
  useLayoutEffect(() => {
    if (!turned.current) return;
    turned.current = false;
    if (all) list.current?.querySelectorAll<HTMLElement>(".op__row :is(a, button)")[pages.paged ? 0 : FIRST]?.focus({ preventScroll: true });
    else if (root.current) scrollTo(placeOf(root.current), { duration: 0.8 });
    ScrollTrigger.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [all]);

  const row = (key: string, name: React.ReactNode, line: string, top = false) => (
    <article
      className={`op__row ${top ? "op__row--top" : ""} ${top && TOP_DARK ? "op__row--dark" : ""}`}
      data-at={LEAD && at === key ? "" : undefined}
      onPointerEnter={(e) => {
        if (CAREERS_IMAGES[key]) setSeen(key);
        if (e.pointerType === "mouse") setAt(key);
      }}
      onFocus={(e) => {
        if (CAREERS_IMAGES[key]) setSeen(key);
        if (e.target.matches(":focus-visible")) setAt(key);
      }}
      onBlur={() => setAt(null)}
    >
      {!LEAD && <JobArt slug={key} className="op__art" />}
      {top && <span className="op__top">{t.top}</span>}
      <div>
        <h3>{name}</h3>
        <p>{line}</p>
      </div>
      <span className="op__go" aria-hidden>
        {LEAD ? <Icon name="arrow-right" size={28} stroke={1.5} /> : <Icon name={rtl ? "chevron-left" : "chevron-right"} size={20} stroke={1.75} />}
      </span>
    </article>
  );

  return (
    <section className={`sec rj op ${LEAD ? "op--lead" : ""}`} id="vacancies" ref={root}>
      <header className="op__head">
        <BrandLabel index="02">{t.label}</BrandLabel>
        <Lines lines={t.rowLines} className="h2" />
      </header>
      <div className="op__grid">
        <div className="op__side" data-reveal="" aria-hidden>
          <div className="op__photos">
            {sorted
              .filter((x) => CAREERS_IMAGES[x.slug])
              .map((x) => (
                <div key={x.slug} className="op__ph" data-on={x.slug === seen} style={{ "--at": CAREERS_FOCUS[x.slug] } as React.CSSProperties}>
                  <Photo src={CAREERS_IMAGES[x.slug]} sizes="(max-width: 899px) 100vw, 30vw" />
                </div>
              ))}
          </div>
        </div>
        <ul className="op__list" id="op-list" ref={list} data-all={all ? "" : undefined} onPointerLeave={() => setAt(null)}>
          {sorted.map((x, i) =>
            i < from || i >= to ? null : (
              <li key={x.slug} className={i < FIRST ? undefined : "op__new"} style={{ "--i": i - FIRST } as React.CSSProperties}>
                {row(
                  x.slug,
                  <button type="button" aria-haspopup="dialog" onClick={() => setOpen(x)}>
                    {x.title}
                  </button>,
                  x.line,
                  LEAD && i === 0 && x.urgent,
                )}
              </li>
            ),
          )}
          {all && to > sorted.length && (
            <li className="op__new" style={{ "--i": sorted.length - FIRST } as React.CSSProperties}>
              {row("other", <a href={`/${locale}/careers/apply`}>{t.other}</a>, t.otherText)}
            </li>
          )}
        </ul>
      </div>
      {all && <Pager of={pages} />}
      <Cta
        type="button"
        className="op__all"
        aria-expanded={all}
        aria-controls="op-list"
        onClick={() => {
          turned.current = true;
          setAll(!all);
          pages.show(all ? 0 : 1);
        }}
      >
        {all ? t.fewer : t.viewAll}
      </Cta>
      <RoleSheet role={open} onClose={() => setOpen(null)} />
    </section>
  );
}
