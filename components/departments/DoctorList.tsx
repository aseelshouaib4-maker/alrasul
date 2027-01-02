"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { SHOW_DOCTORS } from "@/lib/content";
import { departmentPageWords } from "@/lib/departmentPage";
import { countOf, departmentsDictionaries } from "@/lib/departments";
import { plain, type Doctor } from "@/lib/directory";
import { gsap, PHONE } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { DOCTOR_ZOOM } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Cta, Photo } from "../ui";
import { Icon } from "../icons";
import Select from "../Select";
import { FilterSheet, openSheet } from "../FilterSheet";
import { Filter, motionOk, useFlipList, useListReveal } from "../media/parts";

/** How many doctors show before "Show all". */
const FIRST = 8;
/** Up to this many specialties are chips; more are a list to pick from. */
const CHIPS = 7;

/** Where a doctor's photo is not in yet: the guide's plain figure. */
export const Outline = () => (
  <svg className="doc__none" viewBox="0 0 200 250" preserveAspectRatio="xMidYMax slice" aria-hidden>
    <circle cx="100" cy="72" r="35" />
    <path d="M38 250v-68a62 62 0 0 1 124 0v68Z" />
  </svg>
);

/**
 * One doctor: the portrait and the name on one white card, a thin green frame
 * behind it. Pointed at, or reached with the keyboard, the photo makes room for
 * the two things to do next, book with this doctor or read their profile, and
 * the frame closes around the card. On a touch screen, and on any phone-wide one,
 * nothing waits for a pointer: both are always there, and a tap anywhere else on
 * the card opens the profile. Phones lay the card on its side, photo beside words.
 */
function Card({ d, role, book }: { d: Doctor; role: string; book: boolean }) {
  const { locale } = useSite();
  const w = departmentPageWords[locale];
  const near = DOCTOR_ZOOM[d.photo ?? ""];
  const profile = SHOW_DOCTORS ? `/${locale}/doctors/${d.slug}` : undefined;
  const tap = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest("a") || !matchMedia(`(hover: none), ${PHONE}`).matches) return;
    e.currentTarget.querySelector<HTMLElement>(".dd__pic")?.click();
  };
  return (
    <li className="doc dd__card" data-flip-id={d.id} onClick={tap}>
      <span className="dd__frame" aria-hidden />
      <a className="dd__pic" href={profile} tabIndex={-1} aria-hidden style={{ "--zoom": near?.zoom, "--from": near?.from } as React.CSSProperties}>
        {d.photo ? <Photo src={d.photo} sizes="(max-width: 699px) 50vw, 25vw" /> : <Outline />}
      </a>
      <div className="dd__plate">
        <h3>{d.name}</h3>
        <p>{role}</p>
        <div className="dd__more">
          <div className="dd__acts">
            {book && (
              <Cta size="sm" reveal="none" href={`/${locale}?doctor=${d.slug}#book`} aria-label={`${w.book}: ${d.name}`}>
                {w.book}
              </Cta>
            )}
            {profile && (
              <Cta size="sm" reveal="none" className="dd__view" href={profile} aria-label={`${w.view}: ${d.name}`}>
                {w.view}
              </Cta>
            )}
          </div>
        </div>
      </div>
    </li>
  );
}

/**
 * Doctors as cards, with the way to narrow them that suits how many there are:
 * a few specialties are chips; a long list gets a search by name and a list of
 * specialties. Phones always get the search beside one Filter button. When the list changes, the cards that stay slide to their new
 * places and the new ones rise in.
 */
export function DoctorList({
  doctors,
  specialties,
  book = true,
}: {
  doctors: Doctor[];
  /** in the order to show them */
  specialties?: string[];
  /** false on a test's page, where no doctor is chosen: the cards then only lead to the profile */
  book?: boolean;
}) {
  const { locale } = useSite();
  const t = departmentsDictionaries[locale].find;
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const w = departmentPageWords[locale];
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [all, setAll] = useState(false);

  const roles = useMemo(() => (specialties?.length ? specialties : [...new Set(doctors.flatMap((d) => d.roles))]), [doctors, specialties]);
  const sorted = useMemo(() => [...roles].sort((a, b) => a.localeCompare(b, locale)), [roles, locale]);
  const chips = roles.length <= CHIPS;

  const words = plain(q).trim().split(/\s+/).filter(Boolean);
  const found = doctors.filter((d) => {
    const text = plain(`${d.name} ${d.roles.join(" ")}`);
    return (!role || d.roles.includes(role)) && words.every((w) => text.includes(w));
  });
  const shown = all ? found : found.slice(0, FIRST);

  const key = shown.map((d) => d.id).join();
  // Cards rise in while scrolling until someone narrows the list; from then on they only
  // slide, as a second rise would stop a card halfway to its new place.
  const [touched, setTouched] = useState(false);
  useListReveal(root, touched ? ".doc[data-rise]" : ".doc", touched);
  // Ending the rise puts the cards back to where it began, unseen: show them before the slide
  // below measures them. (The order of these three hooks matters.)
  useLayoutEffect(() => {
    if (touched && list.current) gsap.set(list.current.children, { clearProps: "opacity,transform" });
  }, [touched]);
  const slide = useFlipList(list, key);
  const change = (update: () => void) =>
    slide(() => {
      setTouched(true);
      update();
    });

  const pick = (r: string) =>
    change(() => {
      setRole(r);
      setAll(false);
    });
  const type = (v: string) =>
    change(() => {
      setQ(v);
      setAll(false);
    });

  // After "Show all", the focus goes to the first doctor it brought.
  const showAll = () => {
    change(() => setAll(true));
    requestAnimationFrame(() => list.current?.children[FIRST]?.querySelector("a")?.focus({ preventScroll: true }));
  };
  // The list narrows as you type; the button (or Enter) goes down to it.
  const toList = () => {
    const el = list.current;
    if (!el) return;
    const offset = -(document.querySelector<HTMLElement>(".nav")?.offsetHeight ?? 0) - 40;
    const lenis = getLenis();
    lenis?.resize(); // the page has just grown by the list
    if (lenis) lenis.scrollTo(el, { offset, immediate: !motionOk() });
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset });
  };
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    requestAnimationFrame(toList);
  };
  const form = (
    <form className="docs__find" role="search" aria-label={t.eyebrow} onSubmit={go}>
      <label className="docs__field">
        <Icon name="search" size={20} />
        <input type="search" value={q} onChange={(e) => type(e.target.value)} placeholder={t.search} aria-label={t.search} />
      </label>
      <label className="docs__field">
        <Select value={role} onChange={pick} aria-label={t.specialty} options={[{ value: "", label: t.all }, ...sorted.map((r) => ({ value: r, label: r }))]} />
      </label>
      <Cta type="submit" reveal="none">
        {t.go}
      </Cta>
    </form>
  );

  return (
    <div ref={root} className="docs">
      {/* Phones only (department-page.css); the wider screens' tools follow. */}
      <div className="dtools">
        {(doctors.length > 4 || roles.length > 1) && (
          <div className="dtools__row">
            <label className="dtools__find">
              <Icon name="search" size={20} />
              <input type="search" enterKeyHint="search" value={q} onChange={(e) => type(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()} placeholder={w.name} aria-label={t.search} />
            </label>
            {roles.length > 1 && (
              <button
                type="button"
                className="dtools__open"
                data-on={role ? "" : undefined}
                aria-haspopup="dialog"
                onClick={() => openSheet(sheet)}
              >
                <Icon name="sliders" size={20} />
                {w.filter}
              </button>
            )}
          </div>
        )}
        {found.length > 0 && (
          <div className="dtools__now">
            <p aria-hidden>{countOf("doctors", found.length, locale)}</p>
            {role && (
              <button type="button" aria-label={`${w.remove}: ${role}`} onClick={() => pick("")}>
                <span>{role}</span>
                <Icon name="close" size={16} />
              </button>
            )}
          </div>
        )}
        {roles.length > 1 && (
          <FilterSheet
            sheet={sheet}
            title={t.specialty}
            value={role}
            onPick={pick}
            options={[{ key: "", label: t.all, count: doctors.length }, ...sorted.map((r) => ({ key: r, label: r, count: doctors.filter((d) => d.roles.includes(r)).length }))]}
          />
        )}
      </div>
      {!chips ? (
        form
      ) : (
        roles.length > 1 && (
          <div className="docs__bar">
            <Filter label={t.specialty} value={role} options={[{ key: "", label: t.allShort }, ...roles.map((r) => ({ key: r, label: r }))]} onChange={pick} />
          </div>
        )
      )}
      <p className={found.length ? "sr-only" : "docs__none"} role="status">
        {found.length ? countOf("doctors", found.length, locale) : t.none}
      </p>

      <ul className="docs__grid" ref={list}>
        {shown.map((d) => (
          <Card
            key={d.id}
            d={d}
            role={role || (roles.find((r) => d.roles.includes(r)) ?? d.roles[0])}
            book={book}
          />
        ))}
      </ul>

      {!found.length && (
        <button
          type="button"
          className="tlink docs__reset"
          onClick={() => {
            setQ("");
            setRole("");
                }}
        >
          {t.clear}
        </button>
      )}
      {shown.length < found.length && (
        <p className="docs__more">
          <button type="button" className="tlink" onClick={showAll}>
            {t.showAll} ({found.length})
          </button>
        </p>
      )}
    </div>
  );
}
