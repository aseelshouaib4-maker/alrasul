"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { SHOW_DOCTORS } from "@/lib/content";
import { countOf, departmentsDictionaries, DEPARTMENTS } from "@/lib/departments";
import { plain, type Doctor } from "@/lib/directory";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { DOCTOR_ZOOM, FIND_DOCTOR } from "@/lib/testImages";
import { cameBack, useSite } from "../SiteContext";
import { Cta, Photo } from "../ui";
import { Icon } from "../icons";
import { SecHead } from "../about/parts";
import { Pager, usePages } from "../pages";
import { Filter, motionOk, useFlipList, useListReveal } from "../media/parts";
import { placeOf } from "../frames";

/** The opening of Find a doctor has two designs: true, a glass panel in front of the doctor; false, the earlier one on the light tint. */
const GLASS: boolean = true;

/** Under Find a doctor: true, doctors show only once someone searches; false, the first ones show from the start. */
const ON_SEARCH: boolean = true;
/** The last search on this page, kept for the way back from a doctor's page. */
const searchKey = () => `find:${location.pathname}`;

/** How many doctors show before "Show all". */
const FIRST = 8;
/** Up to this many specialties are chips; more are a list to pick from. */
const CHIPS = 7;
/** The guide's frame colours, in turn from card to card. */
const FRAMES = ["green", "light", "turquoise"];

/** Where a doctor's photo is not in yet: the guide's plain figure. */
export const Outline = () => (
  <svg className="doc__none" viewBox="0 0 200 250" preserveAspectRatio="xMidYMax slice" aria-hidden>
    <circle cx="100" cy="72" r="35" />
    <path d="M38 250v-68a62 62 0 0 1 124 0v68Z" />
  </svg>
);

/**
 * One doctor, as the guide sets its people: the portrait inside a thin frame,
 * the ink rising from the foot, and on it the years of experience, the name and
 * the specialty. The whole card leads to the doctor's own page.
 */
function Card({ d, frame }: { d: Doctor; frame: string }) {
  const { locale } = useSite();
  const t = departmentsDictionaries[locale].find;
  const near = DOCTOR_ZOOM[d.photo ?? ""];
  return (
    <li className="doc" data-flip-id={d.id}>
      <a
        className="doc__card"
        href={SHOW_DOCTORS ? `/${locale}/doctors/${d.slug}` : `/${locale}#book`}
        style={{ "--frame": `var(--${frame})`, "--zoom": near?.zoom, "--from": near?.from } as React.CSSProperties}
      >
        <span className="doc__pic">{d.photo ? <Photo src={d.photo} sizes="(max-width: 699px) 50vw, 25vw" /> : <Outline />}</span>
        <span className="doc__body">
          <strong className="doc__name">{d.name}</strong>
          <span className="doc__role">{d.roles.join(locale === "ar" ? "، " : ", ")}</span>
          {d.years && <span className="doc__years">{countOf("years", d.years, locale)}</span>}
          <span className="sr-only">{SHOW_DOCTORS ? t.open : t.book}</span>
        </span>
      </a>
    </li>
  );
}

/**
 * The opening of Find a doctor: the title and the search on the light tint, a
 * doctor standing at the far side among the site's own graphics (the turquoise
 * block, the thin green frame, the dot field, as in the homepage's Find care),
 * and the hospital's figures on a white strip cut into its foot.
 */
function Panel({ doctors, specialties, children }: { doctors: number; specialties: number; children: React.ReactNode }) {
  const { locale, rtl, ready } = useSite();
  const t = departmentsDictionaries[locale].find;
  const root = useRef<HTMLDivElement>(null);
  const clip = useId();
  const [x, y, w, h] = FIND_DOCTOR.box.split(" ").map(Number);

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const side = rtl ? -1 : 1;
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 65%", toggleActions: "play none none reverse" }, defaults: { ease: "expo.out", duration: 1.2 } })
          .from(q(".fd__block"), { scaleY: 0, transformOrigin: "50% 100%", ease: "expo.inOut", duration: 1.1 }, 0)
          .from(q(".fd__who"), { yPercent: 12, autoAlpha: 0 }, 0.5)
          .from(q(".fd__frame"), { x: 40 * side, autoAlpha: 0 }, 0.7)
          .from(q(".fd__dots"), { autoAlpha: 0 }, 0.9);
      });
    },
    { scope: root, dependencies: [ready, rtl], revertOnUpdate: true },
  );

  return (
    <div className="fd" ref={root}>
      <div className="fd__copy">
        <SecHead index="02" label={t.eyebrow} lines={t.lines} />
        {children}
      </div>
      <div className="fd__art" aria-hidden>
        <span className="fd__dots" />
        <span className="fd__block" />
        <span className="fd__frame" />
        <svg className="fd__who" viewBox={`${x} ${y} ${w} ${h}`}>
          <clipPath id={clip}>
            <path d={FIND_DOCTOR.outline} />
          </clipPath>
          <image href={FIND_DOCTOR.src} width="1600" height="1067" clipPath={`url(#${clip})`} />
        </svg>
      </div>
      <dl className="fd__stats">
        {(
          [
            [doctors, t.stats.doctors],
            [specialties, t.stats.specialties],
            [DEPARTMENTS.length, t.stats.departments],
          ] as const
        ).map(([n, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * The opening of Find a doctor, as in the client's reference: a doctor standing
 * in the middle on the guide's turquoise, and in front of her a pane of frosted
 * glass with the title, the search, and the specialties with the most doctors
 * as shortcuts.
 */
function GlassPanel({
  doctors,
  specialties,
  tags,
  role,
  onTag,
  children,
}: {
  doctors: number;
  specialties: number;
  tags: string[];
  role: string;
  onTag: (r: string) => void;
  children: React.ReactNode;
}) {
  const { locale, ready } = useSite();
  const t = departmentsDictionaries[locale].find;
  const root = useRef<HTMLDivElement>(null);
  const clip = useId();
  const [x, y, w, h] = FIND_DOCTOR.box.split(" ").map(Number);

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 65%", toggleActions: "play none none reverse" }, defaults: { ease: "expo.out", duration: 1.3 } })
          .from(".fg__who", { yPercent: 8, autoAlpha: 0 }, 0)
          .from(".fg__panel", { y: 70, autoAlpha: 0 }, 0.3)
          .from(".fg__tags > li", { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.07 }, 0.7);
      });
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    <div className="fg" ref={root}>
      <svg className="fg__who" viewBox={`${x} ${y} ${w} ${h}`} aria-hidden>
        <clipPath id={clip}>
          <path d={FIND_DOCTOR.outline} />
        </clipPath>
        <image href={FIND_DOCTOR.src} width="1600" height="1067" clipPath={`url(#${clip})`} />
      </svg>
      <div className="fg__panel">
        <SecHead index="02" label={t.eyebrow} lines={t.lines} />
        <p className="fg__count">
          <span>
            {doctors} {t.stats.doctors}
          </span>
          <span>
            {specialties} {t.stats.specialties}
          </span>
        </p>
        {children}
        <ul className="fg__tags" aria-label={t.specialty}>
          {tags.map((r) => (
            <li key={r}>
              <button type="button" className="fg__tag" aria-pressed={role === r} onClick={() => onTag(r)}>
                {r}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/**
 * Doctors as cards, with the way to narrow them that suits how many there are:
 * a few specialties are chips; a long list gets a search by name and a list of
 * specialties, and Find a doctor (`search`) sets that search in its own opening. When the list changes, the cards that stay slide to their new
 * places and the new ones rise in.
 */
export function DoctorList({ doctors, specialties, search = false }: { doctors: Doctor[]; /** in the order to show them */ specialties?: string[]; search?: boolean }) {
  const { locale } = useSite();
  const t = departmentsDictionaries[locale].find;
  const root = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [all, setAll] = useState(false);
  /** Search was pressed: with nothing typed or picked, that asks for everyone. */
  const [asked, setAsked] = useState(false);

  const roles = useMemo(() => (specialties?.length ? specialties : [...new Set(doctors.flatMap((d) => d.roles))]), [doctors, specialties]);
  const sorted = useMemo(() => [...roles].sort((a, b) => a.localeCompare(b, locale)), [roles, locale]);
  const chips = !search && roles.length <= CHIPS;

  const words = plain(q).trim().split(/\s+/).filter(Boolean);
  const found = doctors.filter((d) => {
    const text = plain(`${d.name} ${d.roles.join(" ")}`);
    return (!role || d.roles.includes(role)) && words.every((w) => text.includes(w));
  });
  const open = !search || !ON_SEARCH || asked || !!role || words.length > 0;
  const list = useRef<HTMLUListElement>(null);
  const pages = usePages(list, found.length, 4, { about: `${role}|${q}`, name: "doctors" });
  const shown = !open ? [] : pages.paged ? found.slice(pages.start, pages.end) : all ? found : found.slice(0, FIRST);

  const key = shown.map((d) => d.id).join();
  const change = useFlipList(list, key);
  useListReveal(root, ".doc", key);

  const pick = (r: string) =>
    change(() => {
      setRole(r);
      setAll(false);
      setAsked(false);
    });
  const type = (v: string) =>
    change(() => {
      setQ(v);
      setAll(false);
      setAsked(false);
    });

  // Back from a doctor's page: the search is as it was left (SiteContext returns to the place).
  useEffect(() => {
    if (!search || !cameBack()) return;
    const last = JSON.parse(sessionStorage.getItem(searchKey()) ?? "null") as { q: string; role: string; all: boolean; asked: boolean } | null;
    if (!last) return;
    setQ(last.q);
    setRole(last.role);
    setAll(last.all);
    setAsked(last.asked);
  }, [search]);
  useEffect(() => {
    if (search) sessionStorage.setItem(searchKey(), JSON.stringify({ q, role, all, asked }));
  }, [search, q, role, all, asked]);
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
    if (lenis) lenis.scrollTo(placeOf(el) + offset, { immediate: !motionOk() });
    else window.scrollTo({ top: placeOf(el) + offset });
  };
  const go = (e: React.FormEvent) => {
    e.preventDefault();
    if (!open) change(() => setAsked(true));
    requestAnimationFrame(toList);
  };
  // The specialties with the most doctors, as shortcuts; pressing the chosen one again clears it.
  const tags = useMemo(() => {
    const count = (r: string) => doctors.filter((d) => d.roles.includes(r)).length;
    return [...roles].sort((a, b) => count(b) - count(a)).slice(0, 4);
  }, [doctors, roles]);
  const onTag = (r: string) => {
    pick(role === r ? "" : r);
    if (role !== r) requestAnimationFrame(toList);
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
    <div ref={root} className={search ? "docs docs--search" : "docs"}>
      {search ? (
        GLASS ? (
          <GlassPanel doctors={doctors.length} specialties={roles.length} tags={tags} role={role} onTag={onTag}>
            {form}
          </GlassPanel>
        ) : (
          <Panel doctors={doctors.length} specialties={roles.length}>
            {form}
          </Panel>
        )
      ) : !chips ? (
        form
      ) : (
        roles.length > 1 && (
          <div className="docs__bar">
            <Filter label={t.specialty} value={role} options={[{ key: "", label: t.allShort }, ...roles.map((r) => ({ key: r, label: r }))]} onChange={pick} />
          </div>
        )
      )}
      <p className={!open || found.length ? "sr-only" : "docs__none"} role="status">
        {open && (found.length ? countOf("doctors", found.length, locale) : t.none)}
      </p>

      <ul className="docs__grid" ref={list}>
        {shown.map((d) => (
          <Card key={d.id} d={d} frame={FRAMES[doctors.indexOf(d) % FRAMES.length]} />
        ))}
      </ul>

      {open && !found.length && (
        <button
          type="button"
          className="tlink docs__reset"
          onClick={() => {
            setQ("");
            setRole("");
            setAsked(false);
          }}
        >
          {t.clear}
        </button>
      )}
      {open && <Pager of={pages} className="docs__pager" />}
      {open && !pages.paged && shown.length < found.length && (
        <p className="docs__more">
          <button type="button" className="tlink" onClick={showAll}>
            {t.showAll} ({found.length})
          </button>
        </p>
      )}
    </div>
  );
}
