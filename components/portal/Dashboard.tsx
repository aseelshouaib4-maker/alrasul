"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { BOOKINGS, KINDS, KIND_ICONS, VIEWS, WHAT_DOCS, WHAT_FLAG, portalDictionaries, type Booking, type Kind, type Profile, type View } from "@/lib/portal";
import { doctorsOf } from "@/lib/ourDoctors";
import { useSite } from "../SiteContext";
import { LogoMark } from "../ui";
import { Icon, type IconName } from "../icons";
import { useAbout } from "../about/parts";
import { Settings } from "./Places";

const DAY = 86400000;
const VIEW_ICONS: Record<View, IconName> = { top: "grid", sched: "clock", hist: "clipboard", docs: "file-text", book: "calendar" };
/** The physiotherapy plan: how many sessions, and how many were done before the sample bookings. */
const PLAN = 10;
const PLAN_BEFORE = 5;
/** Clinic hours a visit can start at. */
const HOURS = [8, 9, 10, 11, 12, 13, 14];

/** Today in Beirut (as a UTC midnight, so days add up cleanly) and the hour, as a decimal. */
function beirut() {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Beirut", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", hourCycle: "h23" })
      .formatToParts(new Date())
      .map((x) => [x.type, x.value]),
  );
  return { day: Date.UTC(+p.year, +p.month - 1, +p.day), hour: +p.hour + +p.minute / 60 };
}
const monday = (t: number) => t - ((new Date(t).getUTCDay() + 6) % 7) * DAY;
const hh = (h: number) => `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
const span = (b: Booking) => `${hh(b.from)} – ${hh(b.to)}`;
/** Numbers, codes and addresses read left to right in Arabic too; words follow the page. */
const latin = (v: string) => (/[\u0600-\u06ff]/.test(v) ? undefined : "ltr");
/** A doctor's photo at the size it is shown, not the full portrait. */
const thumb = (src: string) => src.replace(/([?&])w=\d+/, "$1w=160");
/** PLACEHOLDER: which of a doctor's hours are already taken by other patients. */
const busy = (doc: number, n: number, h: number) => (n * 3 + h + doc * 2) % 5 === 0;

/** A booking as the page holds it: cancelled or not, and the doctor of one booked here. */
type Item = Booking & { gone: boolean; doc?: string };
type Open = { id: string; mode: "move" | "sure" } | null;
type Tab = "up" | "past" | "gone";

/**
 * What logging in opens, laid out like a clinic app: a rail that switches the
 * file's places (overview, appointments, results, documents, booking), the
 * patient's details beside it, then the place picked. All of it is sample
 * data, set on the visitor's real calendar so "today" is always today.
 * PLACEHOLDER: the doctors are the hospital's own names (lib/ourDoctors.ts)
 * paired with made-up appointments; the plan, notes, readings, payments and
 * files are made up too, and booking here only adds to this page. A new
 * patient (me) gets their own answers and an empty file instead of the sample.
 */
export function Dashboard({ me, onOut }: { me: Profile | null; onOut: () => void }) {
  const { locale, t: site, scrollTo } = useSite();
  const p = portalDictionaries[locale];
  const t = p.dash;
  const docs = doctorsOf(locale);
  const common = useAbout().common;
  const tag = locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB";
  const fmt = (d: number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(tag, { timeZone: "UTC", ...o }).format(d);
  const long = (d: number) => fmt(d, { weekday: "long", day: "numeric", month: "long" });
  const short = (d: number) => fmt(d, { day: "numeric", month: "short", year: "numeric" });

  const [now, setNow] = useState(beirut);
  useEffect(() => {
    const id = setInterval(() => setNow(beirut()), 60000);
    return () => clearInterval(id);
  }, []);
  const base = monday(now.day);
  const today = Math.round((now.day - base) / DAY);
  const at = (b: Booking) => b.w * 7 + b.d;
  const hour = (b: Booking) => at(b) * 24 + b.from;
  const dateOf = (b: Booking) => base + at(b) * DAY;
  const past = (b: Booking) => at(b) * 24 + b.to <= today * 24 + now.hour;
  const docOf = (b: Item) => docs.find((d) => d.id === (b.doc ?? WHAT_DOCS[b.what]));
  const whatOf = (b: Item) => (b.what >= 0 ? t.what[b.what] : t.kinds[b.kind]);
  const flagOf = (b: Item) => b.what >= 0 && WHAT_FLAG[b.what];

  const [list, setList] = useState<Item[]>(() => (me ? [] : BOOKINGS.map((b) => ({ ...b, gone: false }))));

  // Whose file this is: the new patient's own answers, or the sample.
  const j = p.join;
  const files = me ? [] : t.files;
  const comma = locale === "ar" ? "، " : ", ";
  const words = me?.name.trim().split(/\s+/) ?? [];
  const who = me
    ? {
        name: me.name.trim(),
        initials: [...new Set([words[0], words[words.length - 1]])].map((w) => [...w][0].toUpperCase()).join(locale === "ar" ? " " : ""),
        file: me.file ? `${t.file} ${me.file}` : "",
      }
    : t.patient;
  const infoList: [IconName, string, string][] = me
    ? [
        ["user", j.gender, me.gender && j.genders[me.gender]],
        ["calendar", j.birth, fmt(Date.parse(me.birth), { day: "numeric", month: "long", year: "numeric" })],
        ["phone", j.phone, me.phone],
        ["mail", p.login.email, me.email],
        ["droplet", j.blood, me.blood === "?" ? j.unknown : me.blood],
        ["alert", t.infoList[5][1], me.allergy === "yes" ? me.allergies : t.nothing],
        ["heart-pulse", t.conditions, me.conditions.map((c) => (c === "other" ? me.condText : j.conds[c])).join(comma)],
        ["pill", t.meds, me.meds.trim() || t.nothing],
        ["phone", t.emergency, `${me.ecName}${comma}${me.ecPhone}`],
      ]
    : t.infoList;

  const [view, setView] = useState<View>("top");
  const [exp, setExp] = useState<string | null>(null);
  const [open, setOpen] = useState<Open>(null);
  const [said, setSaid] = useState({ id: "", text: "" });
  const [large, setLarge] = useState(false);
  const [sets, setSets] = useState(false);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<Tab>("up");
  const [kind, setKind] = useState<Kind | "all">("all");
  const [pickHist, setPickHist] = useState<string | null>(null);
  const [pickFile, setPickFile] = useState(0);
  const [bDoc, setBDoc] = useState<string | null>(null);
  const [bDay, setBDay] = useState<number | null>(null);
  const [bHour, setBHour] = useState<number | null>(null);
  const [made, setMade] = useState<string | null>(null);

  const root = useRef<HTMLElement>(null);
  const hi = useRef<HTMLHeadingElement>(null);
  const vh = useRef<HTMLHeadingElement>(null);
  const det = useRef<HTMLElement>(null);
  const setsBtn = useRef<HTMLButtonElement>(null);
  const setsBox = useRef<HTMLDivElement>(null);
  const seq = useRef(1);
  const btns = useRef<Record<string, HTMLElement | null>>({});
  /** Once the new state is on the page, the focus goes to the element that answers it. */
  const then = (key: string) => requestAnimationFrame(() => requestAnimationFrame(() => btns.current[key]?.focus({ preventScroll: true })));
  const keep = (key: string) => (el: HTMLElement | null) => void (btns.current[key] = el);

  // The name takes the focus; the patient's details and the header rise in.
  useGSAP(
    () => {
      hi.current?.focus({ preventScroll: true });
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from(".pp__info, .pp__head", { opacity: 0, y: 24, duration: 0.9, ease: "expo.out", stagger: 0.06, clearProps: "opacity,transform" });
      });
    },
    { scope: root },
  );
  // Each place's parts rise in, one after another, when it opens.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from(".pp__view > *, .pp__grid > *", { opacity: 0, y: 20, duration: 0.8, ease: "expo.out", stagger: 0.04, clearProps: "opacity,transform" });
      });
    },
    { scope: root, dependencies: [view], revertOnUpdate: true },
  );

  // The place is in the address (?v=), so Back returns to the last one and a reload keeps it.
  useEffect(() => {
    const read = () => {
      const v = new URLSearchParams(location.search).get("v") as View | null;
      setView(v && VIEWS.includes(v) ? v : "top");
      setSets(false);
      setOpen(null);
    };
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  // A new place takes the focus at its heading.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) return void (first.current = false);
    requestAnimationFrame(() => (view === "top" ? hi : vh).current?.focus({ preventScroll: true }));
  }, [view]);

  const go = (v: View) => {
    if (v !== view) {
      const u = new URL(location.href);
      if (v === "top") u.searchParams.delete("v");
      else u.searchParams.set("v", v);
      history.pushState(null, "", u);
    }
    setView(v);
    setSets(false);
    setOpen(null);
    setExp(null);
    setNote("");
    const top = root.current ? root.current.getBoundingClientRect().top + scrollY : 0;
    if (scrollY > top) scrollTo(top, { immediate: true });
  };
  const out = () => {
    history.replaceState(null, "", location.pathname);
    onOut();
  };

  // Settings close on Escape (focus back on their button) or on a click outside them.
  useEffect(() => {
    if (!sets) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setSets(false);
      setsBtn.current?.focus();
    };
    const down = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!setsBox.current?.contains(n) && !setsBtn.current?.contains(n)) setSets(false);
    };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", down);
    };
  }, [sets]);

  const sorted = [...list].sort((a, b) => hour(a) - hour(b));
  const upcoming = sorted.filter((b) => !past(b));
  const before = sorted.filter((b) => past(b) && !b.gone).reverse();
  const paid = (b: Item) => before[0]?.id !== b.id;
  const fileOf = (b: Item) => files.findIndex((f) => f.of === b.id);

  // Three other times for a booking: the same hours on the next open days (not Sundays).
  const slotsFor = (s: Item) => {
    const out: { w: number; d: number }[] = [];
    for (let k = 1, n0 = at(s); out.length < 3 && k < 14; k++) if ((n0 + k) % 7 !== 6) out.push({ w: Math.floor((n0 + k) / 7), d: (n0 + k) % 7 });
    return out;
  };
  const set = (id: string, patch: Partial<Item>) => setList((l) => l.map((b) => (b.id === id ? { ...b, ...patch } : b)));

  const openHist = (id: string) => {
    setKind("all");
    setPickHist(id);
    go("hist");
  };
  const openFile = (i: number) => {
    setPickFile(i);
    go("docs");
  };
  const bookWith = (id: string | null) => {
    setBDoc(id);
    setBDay(null);
    setBHour(null);
    setMade(null);
    go("book");
  };

  /** Change the time or cancel; once cancelled, undo. A render function, so a button keeps its focus. */
  const manage = (b: Item) => {
    const o = open?.id === b.id ? open.mode : null;
    return (
      <div className="mg">
        <div className="mg__acts">
          {b.gone ? (
            <>
              <span className="mg__gone">{t.cancelled}</span>
              <button
                type="button"
                className="ppb"
                ref={keep(`${b.id}-undo`)}
                onClick={() => {
                  set(b.id, { gone: false });
                  setSaid({ id: b.id, text: t.back });
                  then(`${b.id}-cancel`);
                }}
              >
                {t.undo}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="ppb"
                ref={keep(`${b.id}-change`)}
                aria-expanded={o === "move"}
                aria-controls={o === "move" ? `mg-${b.id}` : undefined}
                onClick={() => setOpen(o === "move" ? null : { id: b.id, mode: "move" })}
              >
                {t.change}
              </button>
              <button
                type="button"
                className="ppb"
                ref={keep(`${b.id}-cancel`)}
                aria-expanded={o === "sure"}
                aria-controls={o === "sure" ? `mg-${b.id}` : undefined}
                onClick={() => setOpen(o === "sure" ? null : { id: b.id, mode: "sure" })}
              >
                {t.cancel}
              </button>
            </>
          )}
        </div>
        {o && !b.gone && (
          <div className="mg__more" id={`mg-${b.id}`} role="group" aria-label={o === "move" ? t.pick : t.sure}>
            <p>{o === "move" ? t.pick : t.sure}</p>
            <div>
              {o === "move"
                ? slotsFor(b).map((x) => {
                    const d = base + (x.w * 7 + x.d) * DAY;
                    return (
                      <button
                        key={d}
                        type="button"
                        className="ppb ppb--slot"
                        onClick={() => {
                          set(b.id, { w: x.w, d: x.d });
                          setOpen(null);
                          setSaid({ id: b.id, text: `${t.moved} ${long(d)}.` });
                          then(`${b.id}-change`);
                        }}
                      >
                        <strong>{fmt(d, { weekday: "short", day: "numeric", month: "short" })}</strong>
                        <bdi dir="ltr">{hh(b.from)}</bdi>
                      </button>
                    );
                  })
                : [
                    <button
                      key="yes"
                      type="button"
                      className="ppb ppb--ink"
                      onClick={() => {
                        set(b.id, { gone: true });
                        setOpen(null);
                        setSaid({ id: b.id, text: t.gone });
                        then(`${b.id}-undo`);
                      }}
                    >
                      {t.yes}
                    </button>,
                    <button
                      key="keep"
                      type="button"
                      className="ppb"
                      onClick={() => {
                        setOpen(null);
                        then(`${b.id}-cancel`);
                      }}
                    >
                      {t.keep}
                    </button>,
                  ]}
            </div>
          </div>
        )}
        {said.id === b.id && said.text && (
          <p className="mg__said" aria-hidden>
            {said.text}
          </p>
        )}
      </div>
    );
  };

  // ---- Small shared pieces ------------------------------------------------------------------
  /** A card: its title, a link or count beside it, and what it holds. */
  const card = (cls: string, id: string, title: string, body: ReactNode, extra?: ReactNode) => (
    <section className={`ppc ${cls}`} aria-labelledby={`${id}-h`}>
      <div className="ppc__head">
        <h2 id={`${id}-h`}>{title}</h2>
        {extra}
      </div>
      {body}
    </section>
  );
  const all = (v: View) => (
    <button type="button" className="ppc__all" onClick={() => go(v)}>
      {t.viewAll}
      <Icon name="chevron-right" size={14} className="pp__flip" />
    </button>
  );
  const face = (b: Item, size = "") => {
    const d = docOf(b);
    return (
      <span className={`who ${size}`}>
        {d ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb(d.photo)} alt="" />
        ) : (
          <span className="who__lab" aria-hidden>
            <Icon name="flask" size={14} />
          </span>
        )}
        {d ? d.name : t.lab}
      </span>
    );
  };
  const result = (b: Item) => (
    <span className="res" data-off={flagOf(b) || undefined}>
      <Icon name={flagOf(b) ? "alert" : "check"} size={15} stroke={1.75} />
      {flagOf(b) ? t.follow : t.normal}
    </span>
  );
  const pay = (b: Item) => (
    <span className="badge" data-tone={paid(b) ? "ok" : "wait"}>
      {paid(b) ? t.paid : t.pending}
    </span>
  );
  const download = (name: string) => (
    <button type="button" className="ppi ppi--sm" aria-label={`${t.download} ${name}`} onClick={() => setNote(t.noFile)}>
      <Icon name="download" size={16} />
    </button>
  );
  const status = (
    <p className="pp__note" role="status">
      {note}
    </p>
  );
  /** The heading of a place, with the way back to the overview. */
  const head = (title: string, extra?: ReactNode) => (
    <div className="pp__vhead">
      <button type="button" className="ppi" aria-label={t.nav.top} title={t.nav.top} onClick={() => go("top")}>
        <Icon name="chevron-left" size={18} className="pp__flip" />
      </button>
      <h2 ref={vh} tabIndex={-1}>
        {title}
      </h2>
      {extra}
    </div>
  );
  /** Lab readings, each on its scale with the normal band and a mark at the value. */
  const readings = (
    <ul className="rd">
      {p.inside.results.readings.map((r) => {
        const pos = (v: number) => ((v - r.from) / (r.to - r.from)) * 100;
        const st = r.value > r.high ? "high" : r.value < r.low ? "low" : "ok";
        return (
          <li key={r.name} data-st={st}>
            <div className="rd__top">
              <span>{r.name}</span>
              <strong>
                <bdi dir="ltr">
                  {r.value} {r.unit}
                </bdi>
              </strong>
            </div>
            <div className="rd__bar" dir="ltr" aria-hidden>
              <span className="rd__band" style={{ left: `${pos(r.low)}%`, width: `${pos(r.high) - pos(r.low)}%` }} />
              <span className="rd__mark" style={{ left: `${pos(r.value)}%` }} />
            </div>
            <div className="rd__foot">
              <span>
                {t.range} <bdi dir="ltr">{`${r.low}–${r.high}`}</bdi>
              </span>
              <span className="rd__st">
                <Icon name={st === "ok" ? "check" : "alert"} size={14} stroke={1.75} />
                {st === "ok" ? p.inside.results.ok : st === "high" ? p.inside.results.highWord : p.inside.results.lowWord}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );

  // ---- The patient's details, beside every place ----------------------------------------
  const info = (
    <aside className="pp__info" aria-labelledby="info-h">
      <h2 id="info-h">{t.info}</h2>
      <dl className="info">
        {infoList
          .filter(([, , v]) => v)
          .map(([ic, k, v]) => (
            <div key={k}>
              <Icon name={ic} size={18} />
              <dt>{k}</dt>
              <dd>
                <bdi dir={latin(v)}>{v}</bdi>
              </dd>
            </div>
          ))}
      </dl>
    </aside>
  );

  // ---- Overview ---------------------------------------------------------------------------
  const mine = [...new Set([...upcoming.filter((b) => !b.gone), ...sorted].map((b) => b.doc ?? WHAT_DOCS[b.what]).filter(Boolean))] as string[];
  const team = card(
    "ppc--team",
    "team",
    t.team,
    mine.length ? (
      <ul className="team">
        {mine.map((id, i) => {
          const d = docs.find((x) => x.id === id)!;
          const nx = upcoming.find((b) => !b.gone && (b.doc ?? WHAT_DOCS[b.what]) === id);
          return (
            <li key={id} data-on={i === 0 || undefined}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumb(d.photo)} alt="" />
              <span className="team__main">
                <strong>{d.name}</strong>
                <span>{d.role}</span>
                <span className="team__next">{nx ? `${t.nextVisit}: ${fmt(dateOf(nx), { day: "numeric", month: "short" })}` : t.noVisit}</span>
              </span>
              <button type="button" className="ppi ppi--sm" aria-label={`${t.bookWith} ${d.name}`} title={`${t.bookWith} ${d.name}`} onClick={() => bookWith(id)}>
                <Icon name="calendar" size={16} />
              </button>
            </li>
          );
        })}
      </ul>
    ) : (
      <p className="ppc__none">{t.noTeam}</p>
    ),
    <span className="pp__count">{mine.length}</span>,
  );

  const timeline = card(
    "ppc--sched",
    "sched",
    t.schedule,
    upcoming.length ? (
      <ol className="tl">
        {upcoming.slice(0, 3).map((b) => {
          const isOpen = exp === b.id;
          return (
            <li key={b.id} data-kind={b.kind} data-gone={b.gone || undefined}>
              <p className="tl__date">{short(dateOf(b))}</p>
              <div className="tl__card" data-open={isOpen || undefined}>
                <button
                  type="button"
                  className="tl__btn"
                  aria-expanded={isOpen}
                  aria-controls={`tl-${b.id}`}
                  onClick={() => {
                    setExp(isOpen ? null : b.id);
                    setOpen(null);
                  }}
                >
                  <strong>{whatOf(b)}</strong>
                  <span className="tl__who">
                    <i aria-hidden />
                    {docOf(b)?.name ?? t.lab}
                  </span>
                  <span className="tl__time">
                    <bdi dir="ltr">{span(b)}</bdi>
                    {b.gone && ` · ${t.cancelled}`}
                  </span>
                  <Icon name="chevron-down" size={16} className="tl__chev" />
                </button>
                {isOpen && (
                  <div className="tl__more" id={`tl-${b.id}`}>
                    <p>
                      <Icon name="map-pin" size={16} />
                      {t.places[b.kind]}
                    </p>
                    {manage(b)}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    ) : (
      <div className="ppc__none">
        <p>{t.none}</p>
        <button type="button" className="ppb ppb--acc" onClick={() => bookWith(null)}>
          {t.book}
        </button>
      </div>
    ),
    all("sched"),
  );

  const therapy = list.filter((b) => b.kind === "therapy" && !b.gone);
  const done = Math.min(PLAN, PLAN_BEFORE + therapy.filter((b) => past(b)).length);
  const comingTherapy = upcoming.filter((b) => b.kind === "therapy" && !b.gone);
  const R = 34;
  const C = 2 * Math.PI * R;
  const plan = card(
    "ppc--plan",
    "plan",
    t.plan,
    me ? (
      <p className="ppc__none">{t.noPlan}</p>
    ) : (
      <>
        <div className="plan">
          <svg className="plan__ring" viewBox="0 0 80 80" aria-hidden>
            <circle cx="40" cy="40" r={R} />
            <circle cx="40" cy="40" r={R} strokeDasharray={`${(done / PLAN) * C} ${C}`} />
          </svg>
          <span className="plan__n" aria-hidden dir="ltr">
            <strong>{done}</strong>/{PLAN}
          </span>
          <div className="plan__txt">
            <strong>{t.planName}</strong>
            <span>
              {done} {t.of} {PLAN} {t.sessions}
            </span>
          </div>
        </div>
        {comingTherapy.length > 0 && (
          <div className="plan__next">
            <h3>{t.coming}</h3>
            <ul>
              {comingTherapy.slice(0, 3).map((b) => (
                <li key={b.id}>
                  <span>{fmt(dateOf(b), { weekday: "short", day: "numeric", month: "short" })}</span>
                  <bdi dir="ltr">{hh(b.from)}</bdi>
                </li>
              ))}
            </ul>
          </div>
        )}
      </>
    ),
    !me && all("sched"),
  );

  const histCard = card(
    "ppc--hist",
    "hist",
    t.history,
    before.length ? (
      <div className="hist">
        <table>
          <thead>
            <tr>
              {t.cols.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {before.slice(0, 5).map((b) => (
              <tr key={b.id}>
                <td data-label={t.cols[0]}>
                  <button type="button" className="hist__visit" onClick={() => openHist(b.id)}>
                    <Icon name={KIND_ICONS[b.kind]} size={16} />
                    <span>
                      <strong>{whatOf(b)}</strong>
                      <span>{short(dateOf(b))}</span>
                    </span>
                  </button>
                </td>
                <td data-label={t.cols[1]}>{face(b)}</td>
                <td data-label={t.cols[2]}>{result(b)}</td>
                <td data-label={t.cols[3]}>{pay(b)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <p className="ppc__none">{t.noVisits}</p>
    ),
    all("hist"),
  );

  const filesCard = card(
    "ppc--docs",
    "docs",
    t.docs,
    files.length ? (
      <>
        <ul className="files">
          {files.map((f, i) => (
            <li key={f.name}>
              <button type="button" className="files__open" onClick={() => openFile(i)}>
                <span className="files__ico" aria-hidden>
                  <Icon name="file-text" size={18} />
                </span>
                <span className="files__main">
                  <strong title={f.name}>
                    <bdi>{f.name}</bdi>
                  </strong>
                  <span>
                    <bdi dir="ltr">{f.size}</bdi>
                  </span>
                </span>
              </button>
              {download(f.name)}
            </li>
          ))}
        </ul>
        {status}
      </>
    ) : (
      <p className="ppc__none">{t.noDocs}</p>
    ),
    all("docs"),
  );

  const overview = (
    <div className="pp__grid">
      {team}
      {timeline}
      {plan}
      {histCard}
      {filesCard}
    </div>
  );

  // ---- Appointments: upcoming, past and cancelled -----------------------------------------
  const tabs: Record<Tab, Item[]> = {
    up: upcoming,
    past: before,
    gone: sorted.filter((b) => b.gone),
  };
  const appts = (
    <div className="pp__view">
      {head(t.nav.sched)}
      <div className="seg" role="group" aria-label={t.nav.sched}>
        {(["up", "past", "gone"] as Tab[]).map((k) => (
          <button key={k} type="button" aria-pressed={tab === k} onClick={() => setTab(k)}>
            {t.tabs[k]}
            <span>{tabs[k].length}</span>
          </button>
        ))}
      </div>
      {tabs[tab].length ? (
        <ul className="ap">
          {tabs[tab].map((b) => {
            const d = dateOf(b);
            return (
              <li key={b.id} data-kind={b.kind} data-gone={b.gone || undefined}>
                <p className="ap__date">
                  <strong>{fmt(d, { day: "numeric" })}</strong>
                  <span>{fmt(d, { month: "short" })}</span>
                  <span>{fmt(d, { weekday: "short" })}</span>
                </p>
                <div className="ap__main">
                  <strong>{whatOf(b)}</strong>
                  {face(b, "who--sm")}
                </div>
                <div className="ap__meta">
                  <span>
                    <Icon name="clock" size={15} />
                    <bdi dir="ltr">{span(b)}</bdi>
                  </span>
                  <span>
                    <Icon name="map-pin" size={15} />
                    {t.places[b.kind]}
                  </span>
                </div>
                {tab === "past" ? (
                  <div className="mg">
                    <div className="mg__acts">
                      <button type="button" className="ppb" onClick={() => openHist(b.id)}>
                        {t.seeResult}
                      </button>
                    </div>
                  </div>
                ) : (
                  manage(b)
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="pp__empty">{t.empty}</p>
      )}
    </div>
  );

  // ---- Results: every past visit, and the one picked in full -----------------------------
  const shown = before.filter((b) => kind === "all" || b.kind === kind);
  const sel = shown.find((b) => b.id === pickHist) ?? shown[0];
  const results = (
    <div className="pp__view">
      {head(t.nav.hist)}
      <div className="seg seg--chips" role="group" aria-label={t.nav.hist}>
        {(["all", ...KINDS] as const).map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>
            {k === "all" ? t.all : t.kinds[k]}
          </button>
        ))}
      </div>
      {sel ? (
        <div className="split">
          <ul className="vlist">
            {shown.map((b) => (
              <li key={b.id}>
                <button
                  type="button"
                  className="vrow"
                  aria-pressed={sel.id === b.id}
                  onClick={() => {
                    setPickHist(b.id);
                    if (matchMedia("(max-width: 899px)").matches && det.current) scrollTo(det.current.getBoundingClientRect().top + scrollY - 96);
                  }}
                >
                  <span className="vrow__ico" data-kind={b.kind} aria-hidden>
                    <Icon name={KIND_ICONS[b.kind]} size={18} />
                  </span>
                  <span className="vrow__main">
                    <strong>{whatOf(b)}</strong>
                    <span>{short(dateOf(b))}</span>
                  </span>
                  {result(b)}
                </button>
              </li>
            ))}
          </ul>
          <section className="detail" ref={det} aria-labelledby="det-h" aria-live="polite">
            <div className="detail__head">
              <span className="vrow__ico" data-kind={sel.kind} aria-hidden>
                <Icon name={KIND_ICONS[sel.kind]} size={20} />
              </span>
              <div>
                <h3 id="det-h">{whatOf(sel)}</h3>
                <p>
                  {long(dateOf(sel))} · <bdi dir="ltr">{span(sel)}</bdi>
                </p>
              </div>
            </div>
            <dl className="facts">
              <div>
                <dt>{t.doctor}</dt>
                <dd>{face(sel, "who--sm")}</dd>
              </div>
              <div>
                <dt>{t.place}</dt>
                <dd>{t.places[sel.kind]}</dd>
              </div>
              <div>
                <dt>{t.cols[2]}</dt>
                <dd>{result(sel)}</dd>
              </div>
              <div>
                <dt>{t.payment}</dt>
                <dd className="facts__pay">
                  <bdi dir="ltr">${t.price[sel.kind]}</bdi>
                  {pay(sel)}
                </dd>
              </div>
            </dl>
            <div className="memo">
              <h4>{t.note}</h4>
              <p>{sel.what >= 0 ? t.notes[sel.what] : t.newNote}</p>
            </div>
            {sel.kind === "lab" && (
              <div>
                <h4 className="detail__sub">{t.readings}</h4>
                {readings}
              </div>
            )}
            {fileOf(sel) >= 0 && (
              <button type="button" className="ppb detail__file" onClick={() => openFile(fileOf(sel))}>
                <Icon name="file-text" size={16} />
                {t.openReport}
              </button>
            )}
          </section>
        </div>
      ) : (
        <p className="pp__empty">{before.length ? t.empty : t.noVisits}</p>
      )}
    </div>
  );

  // ---- Documents: the list, and the one picked as a page ------------------------------------
  const file = files[pickFile];
  const fromB = file?.of ? list.find((b) => b.id === file.of) : undefined;
  const papers = (
    <div className="pp__view">
      {head(t.nav.docs)}
      {file ? (
        <div className="split">
          <ul className="vlist">
            {files.map((f, i) => (
              <li key={f.name}>
                <button type="button" className="vrow" aria-pressed={pickFile === i} onClick={() => setPickFile(i)}>
                  <span className="vrow__ico" aria-hidden>
                    <Icon name="file-text" size={18} />
                  </span>
                  <span className="vrow__main">
                    <strong>
                      <bdi>{f.name}</bdi>
                    </strong>
                    <span>
                      <bdi dir="ltr">{f.size}</bdi>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <section className="detail" aria-labelledby="paper-h">
            <div className="detail__bar">
              <span>{t.preview}</span>
              <button type="button" className="ppb" onClick={() => setNote(t.noFile)}>
                <Icon name="download" size={16} />
                {t.download}
              </button>
            </div>
            {status}
            <article className="paper">
              <header className="paper__head">
                <span className="paper__logo" aria-hidden>
                  <Icon name="heart-pulse" size={18} />
                </span>
                <span>{t.hospital}</span>
                <span className="badge" data-tone="wait">
                  {t.sampleDoc}
                </span>
              </header>
              <h3 id="paper-h">
                <bdi>{file.name.replace(/\.\w+$/, "")}</bdi>
              </h3>
              <dl className="facts facts--paper">
                <div>
                  <dt>{who.name}</dt>
                  <dd>
                    <bdi dir={latin(who.file)}>{who.file}</bdi>
                  </dd>
                </div>
                <div>
                  <dt>{t.issued}</dt>
                  <dd>{short(fromB ? dateOf(fromB) : Date.UTC(2019, 2, 12))}</dd>
                </div>
                {fromB && (
                  <div>
                    <dt>{t.doctor}</dt>
                    <dd>{docOf(fromB)?.name ?? t.lab}</dd>
                  </div>
                )}
              </dl>
              {file.rows.length ? (
                <table className="paper__rows">
                  <tbody>
                    {file.rows.map(([k, v]) => (
                      <tr key={k}>
                        <th scope="row">{k}</th>
                        <td>
                          <bdi dir={latin(v)}>{v}</bdi>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                readings
              )}
            </article>
          </section>
        </div>
      ) : (
        <p className="pp__empty">{t.noDocs}</p>
      )}
    </div>
  );

  // ---- Book a visit: doctor, day, time, then confirm ----------------------------------------
  const days: number[] = [];
  for (let n = today + 1; days.length < 10; n++) if (n % 7 !== 6) days.push(n);
  const docIdx = docs.findIndex((d) => d.id === bDoc);
  const mineAt = (n: number, h: number) => list.some((b) => !b.gone && at(b) === n && b.from < h + 1 && b.to > h);
  const bd = docs[docIdx];
  const newOne = made ? list.find((b) => b.id === made) : undefined;
  const pickBtn = (d: (typeof docs)[number]) => (
    <button
      key={d.id}
      type="button"
      className="bk__doc"
      aria-pressed={bDoc === d.id}
      onClick={() => {
        setBDoc(d.id);
        setBHour(null);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb(d.photo)} alt="" />
      <span>
        <strong>{d.name}</strong>
        <span>{d.role}</span>
      </span>
      <Icon name="check" size={16} stroke={2} className="bk__tick" />
    </button>
  );
  const book = (
    <div className="pp__view">
      {head(t.nav.book)}
      {newOne ? (
        <div className="bk__done">
          <span className="bk__ok" aria-hidden>
            <Icon name="check" size={28} stroke={2} />
          </span>
          <h3 ref={keep("made")} tabIndex={-1}>
            {t.booked}
          </h3>
          <p>
            {whatOf(newOne)} · {docOf(newOne)?.name}
          </p>
          <p>
            {long(dateOf(newOne))} · <bdi dir="ltr">{hh(newOne.from)}</bdi>
          </p>
          <div className="bk__acts">
            <button
              type="button"
              className="ppb ppb--acc"
              onClick={() => {
                setTab("up");
                go("sched");
              }}
            >
              {t.seeAppts}
            </button>
            <button
              type="button"
              className="ppb"
              onClick={() => {
                setMade(null);
                setBDoc(null);
                setBDay(null);
                setBHour(null);
              }}
            >
              {t.again}
            </button>
          </div>
        </div>
      ) : (
        <div className="bk">
          <div className="bk__steps">
            <section className="ppc" aria-labelledby="bk-doc">
              <h3 id="bk-doc" className="bk__h">
                <span>1</span>
                {t.pickDoc}
              </h3>
              {mine.length > 0 && <p className="bk__group">{t.yourTeam}</p>}
              <div className="bk__docs">{docs.filter((d) => mine.includes(d.id)).map(pickBtn)}</div>
              {mine.length > 0 && <p className="bk__group">{t.others}</p>}
              <div className="bk__docs">{docs.filter((d) => !mine.includes(d.id)).map(pickBtn)}</div>
            </section>
            <section className="ppc" aria-labelledby="bk-day">
              <h3 id="bk-day" className="bk__h">
                <span>2</span>
                {t.pickDay}
              </h3>
              <div className="bk__days">
                {days.map((n) => {
                  const d = base + n * DAY;
                  return (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={bDay === n}
                      aria-label={long(d)}
                      onClick={() => {
                        setBDay(n);
                        setBHour(null);
                      }}
                    >
                      <span>{fmt(d, { weekday: "short" })}</span>
                      <strong>{fmt(d, { day: "numeric" })}</strong>
                      <span>{fmt(d, { month: "short" })}</span>
                    </button>
                  );
                })}
              </div>
            </section>
            <section className="ppc" aria-labelledby="bk-time">
              <h3 id="bk-time" className="bk__h">
                <span>3</span>
                {t.pickTime}
              </h3>
              <div className="bk__times">
                {HOURS.map((h) => {
                  const mineHere = bDay !== null && mineAt(bDay, h);
                  const off = bDay === null || docIdx < 0 || mineHere || busy(docIdx, bDay, h);
                  return (
                    <button key={h} type="button" aria-pressed={bHour === h} disabled={off} onClick={() => setBHour(h)}>
                      <bdi dir="ltr">{hh(h)}</bdi>
                      {bDay !== null && docIdx >= 0 && off && <span>{mineHere ? t.yours : t.taken}</span>}
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
          <aside className="ppc bk__sum" aria-labelledby="bk-sum">
            <h3 id="bk-sum">{t.summary}</h3>
            <dl className="facts">
              <div>
                <dt>{t.doctor}</dt>
                <dd>
                  {bd ? (
                    <span className="who who--sm">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumb(bd.photo)} alt="" />
                      {bd.name}
                    </span>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div>
                <dt>{t.date}</dt>
                <dd>{bDay !== null ? long(base + bDay * DAY) : "—"}</dd>
              </div>
              <div>
                <dt>{t.time}</dt>
                <dd>
                  <bdi dir="ltr">{bHour !== null ? `${hh(bHour)} – ${hh(bHour + 1)}` : "—"}</bdi>
                </dd>
              </div>
              <div>
                <dt>{t.place}</dt>
                <dd>{t.places.visit}</dd>
              </div>
            </dl>
            {(!bd || bDay === null || bHour === null) && <p className="bk__hint">{t.missing}</p>}
            <button
              type="button"
              className="ppb ppb--acc bk__go"
              disabled={!bd || bDay === null || bHour === null}
              onClick={() => {
                if (!bd || bDay === null || bHour === null) return;
                const id = `n${seq.current++}`;
                setList((l) => [...l, { id, kind: "visit", what: -1, doc: bd.id, w: Math.floor(bDay / 7), d: bDay % 7, from: bHour, to: bHour + 1, gone: false }]);
                setMade(id);
                setSaid({ id: "", text: `${t.booked} ${long(base + bDay * DAY)}, ${hh(bHour)}.` });
                then("made");
              }}
            >
              {t.confirm}
            </button>
          </aside>
        </div>
      )}
    </div>
  );

  const views: Record<View, ReactNode> = { top: overview, sched: appts, hist: results, docs: papers, book };

  return (
    <section className="pp" id="file" ref={root}>
      <div className="pp__app" data-large={large || undefined}>
        <nav className="pp__rail" aria-label={t.crumb}>
          <div className="pp__rail-in">
            <a className="pp__logo" href={`/${locale}`} aria-label={p.login.site} title={p.login.site}>
              <LogoMark height={26} />
            </a>
            <ul>
              {VIEWS.map((k) => (
                <li key={k}>
                  <button type="button" className="ppi ppi--rail" aria-current={view === k ? "page" : undefined} aria-label={t.nav[k]} title={t.nav[k]} onClick={() => go(k)}>
                    <Icon name={VIEW_ICONS[k]} size={20} />
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" className="ppi ppi--rail pp__out" aria-label={t.out} title={t.out} onClick={out}>
              <Icon name="log-out" size={20} />
            </button>
          </div>
        </nav>

        {info}

        <div className="pp__main">
          <div className="pp__bar">
            <nav aria-label={common.breadcrumb} className="pp__crumbs">
              <ol>
                <li>
                  <a href={`/${locale}`}>{t.site}</a>
                </li>
                <li>
                  <Icon name="chevron-right" size={14} className="pp__sep" />
                  {view === "top" ? (
                    <span aria-current="page">{t.crumb}</span>
                  ) : (
                    <button type="button" onClick={() => go("top")}>
                      {t.crumb}
                    </button>
                  )}
                </li>
                {view !== "top" && (
                  <li>
                    <Icon name="chevron-right" size={14} className="pp__sep" />
                    <span aria-current="page">{t.nav[view]}</span>
                  </li>
                )}
              </ol>
            </nav>
            {view !== "book" && (
              <button type="button" className="ppb ppb--acc" onClick={() => bookWith(null)}>
                <Icon name="calendar" size={16} />
                {t.book}
              </button>
            )}
          </div>

          {/* Phones: the places as a row of tabs, since the rail is hidden. */}
          <nav className="pp__tabs" aria-label={t.crumb}>
            {VIEWS.map((k) => (
              <button key={k} type="button" aria-current={view === k ? "page" : undefined} onClick={() => go(k)}>
                <Icon name={VIEW_ICONS[k]} size={16} />
                {t.nav[k]}
              </button>
            ))}
          </nav>

          <div className="pp__panel">
            <header className="pp__head">
              <div className="pp__who">
                <span className="pp__avatar" aria-hidden>
                  {who.initials}
                </span>
                <div>
                  <div className="pp__name">
                    <h1 ref={hi} tabIndex={-1}>
                      {who.name}
                    </h1>
                    <span className="badge" data-tone="ok">
                      {me ? t.fresh : t.sample}
                    </span>
                  </div>
                  <p>
                    {who.file && <bdi dir={latin(who.file)}>{who.file}</bdi>}
                    {me ? !who.file && t.noFileNo : ` · ${t.since}`}
                  </p>
                </div>
              </div>
              <div className="pp__tools">
                <a className="ppi" href={`tel:${site.contact.phoneHref}`} aria-label={t.call} title={t.call}>
                  <Icon name="phone" size={18} />
                </a>
                <button type="button" className="ppi" aria-label={t.book} title={t.book} onClick={() => bookWith(null)}>
                  <Icon name="calendar" size={18} />
                </button>
                <div className="pp__set">
                  <button
                    type="button"
                    className="ppi"
                    ref={setsBtn}
                    aria-expanded={sets}
                    aria-controls="pd-sets"
                    aria-label={t.settings}
                    title={t.settings}
                    onClick={() => setSets(!sets)}
                  >
                    <Icon name="sliders" size={18} />
                  </button>
                  {sets && (
                    <div className="pp__sets" id="pd-sets" ref={setsBox} role="group" aria-label={t.settings}>
                      <Settings large={large} setLarge={setLarge} />
                    </div>
                  )}
                </div>
                <button type="button" className="ppi pp__out2" aria-label={t.out} title={t.out} onClick={out}>
                  <Icon name="log-out" size={18} />
                </button>
              </div>
            </header>

            {views[view]}
          </div>
        </div>
      </div>
      <p className="sr-only" role="status">
        {said.text}
      </p>
    </section>
  );
}
