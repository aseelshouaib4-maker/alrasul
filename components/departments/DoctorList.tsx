"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SHOW_DOCTORS } from "@/lib/content";
import { departmentPageWords } from "@/lib/departmentPage";
import { countOf, departmentsDictionaries } from "@/lib/departments";
import { plain, type Doctor } from "@/lib/directory";
import { getLenis } from "@/lib/lenis";
import { DOCTOR_ZOOM } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Cta, Photo } from "../ui";
import { Icon } from "../icons";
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
 * the frame closes around the card. Where there is no pointer the first tap
 * opens it, and a second one on the photo closes it.
 */
function Card({ d, role, book, open, onOpen }: { d: Doctor; role: string; book: boolean; open: boolean; onOpen: (open: boolean) => void }) {
  const { locale } = useSite();
  const w = departmentPageWords[locale];
  const near = DOCTOR_ZOOM[d.photo ?? ""];
  const profile = SHOW_DOCTORS ? `/${locale}/doctors/${d.slug}` : undefined;
  const tap = (e: React.MouseEvent<HTMLElement>) => {
    const onButton = open && (e.target as Element).closest(".cta");
    if (onButton || !matchMedia("(hover: none)").matches) return;
    e.preventDefault();
    onOpen(!open);
  };
  return (
    <li className="doc dd__card" data-flip-id={d.id} data-open={open || undefined} onClick={tap}>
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
 * specialties. When the list changes, the cards that stay slide to their new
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
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<Doctor["id"] | null>(null);
  // A tap anywhere else closes the open card.
  useEffect(() => {
    if (open === null) return;
    const away = (e: PointerEvent) => !(e.target as Element).closest(".dd__card[data-open]") && setOpen(null);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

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
        <select value={role} onChange={(e) => pick(e.target.value)} aria-label={t.specialty}>
          <option value="">{t.all}</option>
          {sorted.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <Icon name="chevron-down" size={18} />
      </label>
      <Cta type="submit" reveal="none">
        {t.go}
      </Cta>
    </form>
  );

  return (
    <div ref={root} className="docs">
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
            open={open === d.id}
            onOpen={(yes) => setOpen(yes ? d.id : null)}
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
