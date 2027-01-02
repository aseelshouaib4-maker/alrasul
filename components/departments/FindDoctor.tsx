"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SHOW_DOCTORS } from "@/lib/content";
import { countOf, departmentsDictionaries } from "@/lib/departments";
import { directory, type Doctor } from "@/lib/directory";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, PHONE } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import { about, bare, matches } from "@/lib/search";
import { cameBack, useSite } from "../SiteContext";
import { Cta } from "../ui";
import { Icon } from "../icons";
import Select from "../Select";
import { SecHead } from "../about/parts";
import { motionOk } from "../media/parts";

/** How many doctors show before "Show all". */
const FIRST = 12;
/** The last search, kept for the way back from a doctor's page. */
const searchKey = () => `find:${location.pathname}`;

type Search = { q: string; role: string };
type Hint = { id: string; label: string; note: string; role?: string; doctor?: Doctor };

/**
 * Find a doctor (site map: Departments › Find a Doctor): a white panel across the
 * banner's foot, the first thing on the page. Typing suggests specialties and
 * doctors; Search, Enter or a specialty opens the results under the panel, on
 * this page, and the departments move down. Results are names, never faces.
 */
export default function FindDoctor({ index }: { index: string }) {
  const { locale, ready } = useSite();
  const t = departmentsDictionaries[locale].find;
  const router = useRouter();
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);

  const [q, setQ] = useState("");
  const [role, setRole] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(-1);
  /** What was asked for; null until someone searches. */
  const [asked, setAsked] = useState<Search | null>(null);
  const [all, setAll] = useState(false);

  const doctors = useMemo(() => [...directory(locale)].sort((a, b) => bare(a.name).localeCompare(bare(b.name), locale)), [locale]);
  const roles = useMemo(() => {
    const count = new Map<string, number>();
    doctors.forEach((d) => d.roles.forEach((r) => count.set(r, (count.get(r) ?? 0) + 1)));
    return [...count].map(([name, n]) => ({ name, n })).sort((a, b) => a.name.localeCompare(b.name, locale));
  }, [doctors, locale]);
  const top = useMemo(() => [...roles].sort((a, b) => b.n - a.n).slice(0, 5), [roles]);

  const hrefOf = (d: Doctor) => (SHOW_DOCTORS ? `/${locale}/doctors/${d.slug}` : `/${locale}#book`);
  const comma = locale === "ar" ? "، " : ", ";

  const hints: Hint[] = useMemo(() => {
    if (!q.trim()) return [];
    const inRole = doctors.filter((d) => !role || d.roles.includes(role));
    return [
      ...roles.filter((r) => matches(r.name, q)).slice(0, 3).map((r) => ({ id: `r-${r.name}`, label: r.name, note: countOf("doctors", r.n, locale), role: r.name })),
      ...inRole.filter((d) => matches(bare(d.name), q)).slice(0, 5).map((d) => ({ id: d.id, label: d.name, note: d.roles.join(comma), doctor: d })),
    ];
  }, [q, role, roles, doctors, locale, comma]);
  const showHints = open && hints.length > 0;

  const found = useMemo(
    () => (asked ? doctors.filter((d) => (!asked.role || d.roles.includes(asked.role)) && (!asked.q.trim() || about(`${bare(d.name)} ${d.slug} ${d.roles.join(" ")}`, asked.q))) : []),
    [asked, doctors],
  );
  const shown = all ? found : found.slice(0, FIRST);

  // Back from a doctor's page: the search is as it was left (SiteContext returns to the place).
  useEffect(() => {
    if (!cameBack()) {
      // From the bar's search, "Show all": the same words, their results open.
      const words = new URLSearchParams(location.search).get("find");
      if (words) {
        setQ(words);
        setAsked({ q: words, role: "" });
      }
      return;
    }
    const last = JSON.parse(sessionStorage.getItem(searchKey()) ?? "null") as { asked: Search | null; all: boolean } | null;
    if (!last?.asked) return;
    setQ(last.asked.q);
    setRole(last.asked.role);
    setAsked(last.asked);
    setAll(last.all);
  }, []);
  useEffect(() => {
    sessionStorage.setItem(searchKey(), JSON.stringify({ asked, all }));
  }, [asked, all]);

  const scrollTo = (el: HTMLElement | null) => {
    if (!el) return;
    const offset = -(document.querySelector<HTMLElement>(".nav")?.offsetHeight ?? 0) - 24;
    const lenis = getLenis();
    lenis?.resize(); // the page has just grown by the results
    if (lenis) lenis.scrollTo(el, { offset, immediate: !motionOk() });
    else window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + offset });
  };
  const search = (next: Search) => {
    setQ(next.q);
    setRole(next.role);
    setAsked(next);
    setAll(false);
    setOpen(false);
    setAt(-1);
    // On a phone the panel fills the screen, so the page goes on to the results, and the keyboard closes off them.
    const phone = matchMedia(PHONE).matches;
    if (phone) input.current?.blur();
    requestAnimationFrame(() => {
      scrollTo(phone ? results.current : root.current!.querySelector(".fnd__panel"));
      // The chosen specialty comes to the middle of its row.
      const tag = phone && root.current!.querySelector<HTMLElement>(".fnd__tags [aria-pressed='true']");
      if (!tag) return;
      const row = tag.closest("ul")!;
      const a = tag.getBoundingClientRect();
      const b = row.getBoundingClientRect();
      row.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2);
    });
  };
  const clear = () => {
    setQ("");
    setRole("");
    setAsked(null);
    setAll(false);
    // On a phone the field is off the screen by now, and focusing it would open the keyboard.
    if (matchMedia(PHONE).matches) requestAnimationFrame(() => scrollTo(root.current!.querySelector(".fnd__panel")));
    else input.current?.focus({ preventScroll: true });
  };
  const choose = (h: Hint) => (h.doctor ? router.push(hrefOf(h.doctor)) : search({ q: "", role: h.role! }));

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && showHints) {
      e.preventDefault(); // the first Escape closes the suggestions and keeps the words
      setOpen(false);
      return;
    }
    if (!hints.length || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    setOpen(true);
    const step = e.key === "ArrowDown" ? 1 : -1;
    setAt((i) => (!showHints ? (step > 0 ? 0 : hints.length - 1) : ((i + step + hints.length + 2) % (hints.length + 1)) - 1));
  };

  // The panel rises over the banner's foot as the page opens.
  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline({ delay: 0.45, defaults: { ease: "expo.out" } })
          .from(".fnd__panel", { y: 80, autoAlpha: 0, duration: 1.3, clearProps: "all" })
          .from(".fnd__tags > li", { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.06, clearProps: "all" }, 0.5);
      });
    },
    { scope: root, dependencies: [ready] },
  );
  // Results come in one after the other; what is below them has moved, so its triggers are measured again.
  const key = asked && `${asked.q}|${asked.role}|${all}`;
  useGSAP(
    () => {
      ScrollTrigger.refresh();
      if (!asked || !motionOk()) return;
      gsap.from(gsap.utils.toArray<HTMLElement>(".fnd__list > li", results.current).slice(all ? FIRST : 0), { y: 24, autoAlpha: 0, duration: 0.8, ease: "expo.out", stagger: 0.03, clearProps: "all" });
    },
    { scope: root, dependencies: [key], revertOnUpdate: true },
  );

  return (
    <section className="fnd" id="find-doctor" ref={root}>
      <div className="fnd__panel">
        <SecHead index={index} label={t.eyebrow} lines={[t.lines.join(" ")]}>
          <p className="fnd__count">
            <span>{countOf("doctors", doctors.length, locale)}</span>
            <span>
              {roles.length} {t.specialties}
            </span>
          </p>
        </SecHead>

        <form
          className="fnd__form"
          role="search"
          aria-label={t.eyebrow}
          onSubmit={(e) => {
            e.preventDefault();
            if (showHints && at >= 0) choose(hints[at]);
            else search({ q, role });
          }}
        >
          <div className="fnd__field" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}>
            <Icon name="search" size={20} />
            <input
              ref={input}
              type="text"
              enterKeyHint="search"
              autoComplete="off"
              role="combobox"
              aria-label={t.search}
              aria-autocomplete="list"
              aria-expanded={showHints}
              aria-controls={`${id}-hints`}
              aria-activedescendant={showHints && at >= 0 ? `${id}-${at}` : undefined}
              placeholder={t.search}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setOpen(true);
                setAt(-1);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKey}
            />
            <ul className="fnd__hints" id={`${id}-hints`} role="listbox" aria-label={t.eyebrow} hidden={!showHints} data-lenis-prevent="">
              {hints.map((h, i) => (
                // The press must not take the focus from the field, or the list would close under it.
                <li key={h.id} id={`${id}-${i}`} role="option" aria-selected={i === at} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(h)} onPointerMove={() => setAt(i)}>
                  <Icon name={h.doctor ? "doctor" : "stethoscope"} size={18} />
                  <span>{h.label}</span>
                  <small>{h.note}</small>
                </li>
              ))}
            </ul>
          </div>
          <label className="fnd__field">
            <Select value={role} onChange={setRole} aria-label={t.specialty} options={[{ value: "", label: t.all }, ...roles.map((r) => ({ value: r.name, label: r.name }))]} />
          </label>
          <Cta type="submit" reveal="none">
            {t.go}
          </Cta>
        </form>

        <ul className="fnd__tags" aria-label={t.specialty}>
          {top.map((r) => {
            const on = asked?.role === r.name;
            return (
              <li key={r.name}>
                <button type="button" aria-pressed={on} onClick={() => (on ? clear() : search({ q: "", role: r.name }))}>
                  {r.name}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="fnd__results" ref={results} hidden={!asked}>
        <div className="fnd__bar">
          <p role="status">
            {asked && (found.length ? countOf("doctors", found.length, locale) : t.none)}
            {asked?.role && found.length > 0 && <span> {asked.role}</span>}
          </p>
          <button type="button" className="tlink" onClick={clear}>
            {t.clear}
          </button>
        </div>
        {found.length > 0 ? (
          <ul className="fnd__list">
            {shown.map((d) => (
              <li key={d.id}>
                <a href={hrefOf(d)}>
                  <strong>{d.name}</strong>
                  <span>{d.roles.join(comma)}</span>
                  <Icon name="chevron-right" size={18} />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <div className="fnd__none">
            <p>{t.noneHelp}</p>
            <Cta href={`/${locale}/contact`} reveal="none">
              {t.contact}
            </Cta>
          </div>
        )}
        {shown.length < found.length && (
          <button
            type="button"
            className="tlink fnd__all"
            onClick={() => {
              setAll(true);
              // The button goes, so the focus moves to the first doctor it brought.
              requestAnimationFrame(() => results.current?.querySelectorAll<HTMLElement>(".fnd__list a")[FIRST]?.focus({ preventScroll: true }));
            }}
          >
            {t.showAll} ({found.length})
          </button>
        )}
      </div>
    </section>
  );
}
