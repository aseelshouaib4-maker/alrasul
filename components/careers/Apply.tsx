"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { careersDictionaries, type Vacancy } from "@/lib/careers";
import { APPLICATION, type Group } from "@/lib/careersForm";
import { useSite } from "../SiteContext";
import { Cta } from "../ui";
import { Icon } from "../icons";
import { pad, useAbout } from "../about/parts";
import { motionOk } from "../media/parts";
import { check, Field, type Wrong } from "./fields";

type Data = Record<string, string>;
const ROLE = "position.role";
const LAST = APPLICATION.length - 1;
const startRows = () => Object.fromEntries(APPLICATION.flatMap((p) => p.groups.filter((g) => g.many).map((g) => [g.key, g.many!.start])));

/**
 * The application: the hospital's own questions (lib/careers.ts), one short
 * part at a time, under the name of the position applied for. The parts are
 * listed at the side, their numbers in teal; a finished one is ticked, keeps
 * its answer in sight and can be gone back to. Moving on, the questions slide off and the
 * next ones come in from the side they lie on. Not connected yet: sending only
 * shows the thanks, and nothing leaves the visitor's computer.
 */
export function Apply({ items, role, setRole }: { items: Vacancy[]; role: string; setRole: (r: string) => void }) {
  const { locale, scrollTo, rtl } = useSite();
  const c = careersDictionaries[locale];
  const t = c.form;
  const a = useAbout();
  const job = items.find((x) => x.slug === role);
  const [data, setData] = useState<Data>({});
  const [rows, setRows] = useState<Record<string, number>>(startRows);
  const [cv, setCv] = useState<File | null>(null);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [wrong, setWrong] = useState<Record<string, Wrong>>({});
  const [sent, setSent] = useState(false);
  const panel = useRef<HTMLFormElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const move = useRef<{ dir: number; from: number } | null>(null);
  const busy = useRef(false);

  const all: Data = { ...data, [ROLE]: role };
  const val = (k: string) => all[k] ?? "";
  const part = APPLICATION[step];
  const show = (g: Group) => !g.when || g.when[1].includes(val(g.when[0]));

  /** Every question now on screen in a part, with its key. */
  const asked = (i: number) =>
    APPLICATION[i].groups
      .filter(show)
      .flatMap((g) =>
        Array.from({ length: g.many ? rows[g.key] : 1 }, (_, n) => (g.many ? `${g.key}.${n}` : g.key)).flatMap((at) =>
          g.fields.filter((f) => !f.when || f.when[1].includes(val(`${at}.${f.when[0]}`))).map((f) => ({ f, id: `${at}.${f.k}` })),
        ),
      );

  const answer = (id: string, v: string) => {
    if (id === ROLE) setRole(v);
    else setData((d) => ({ ...d, [id]: v }));
    if (wrong[id])
      setWrong((w) => {
        const rest = { ...w };
        delete rest[id];
        return rest;
      });
  };

  // A long form is easily lost: the browser asks before the page is closed on a started one.
  const started = !sent && (Object.values(data).some(Boolean) || !!cv);
  useEffect(() => {
    if (!started) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [started]);

  /** Slides this part away, then `update` brings the next. */
  const turn = (dir: number, update: () => void) => {
    if (busy.current) return;
    setWrong({});
    const go = () => {
      move.current = { dir, from: panel.current?.offsetHeight ?? 0 };
      update();
      busy.current = false;
    };
    if (!motionOk() || !body.current) return go();
    busy.current = true;
    gsap.to(body.current, { x: dir * (rtl ? 1 : -1) * 48, opacity: 0, duration: 0.24, ease: "power2.in", onComplete: go });
  };
  const goTo = (i: number) =>
    turn(i > step ? 1 : -1, () => {
      setStep(i);
      setReached((r) => Math.max(r, i));
    });

  useLayoutEffect(() => {
    const m = move.current;
    move.current = null;
    if (!m) return;
    const box = panel.current!;
    head.current?.focus({ preventScroll: true });
    // The new part starts at its top, clear of the bar.
    const top = box.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.6) scrollTo(top + scrollY - 100, { duration: 0.8 });
    if (!motionOk()) return ScrollTrigger.refresh();
    const x = m.dir * (rtl ? -1 : 1) * 72;
    gsap.set(body.current, { clearProps: "transform,opacity" });
    gsap.fromTo(
      box.querySelectorAll(".af, .ag__head, .ag__add, .apl__done > *"),
      { x, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.035, clearProps: "transform,opacity" },
    );
    gsap.fromTo(
      box,
      { height: m.from },
      {
        height: box.offsetHeight,
        duration: 0.6,
        ease: "expo.out",
        onComplete: () => {
          gsap.set(box, { clearProps: "height" });
          ScrollTrigger.refresh();
        },
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, sent]);

  /** On to a later part, once this one is filled in. */
  const forward = (to: number) => {
    const found = asked(step)
      .map(({ f, id }) => [id, check(f, val(id))] as const)
      .filter((x): x is readonly [string, Wrong] => !!x[1]);
    setWrong(Object.fromEntries(found));
    if (found.length) {
      panel.current?.querySelector<HTMLElement>(`[data-key="${found[0][0]}"] :is(input:not([type="hidden"]), button)`)?.focus();
      return;
    }
    if (to <= LAST) goTo(to);
    else turn(1, () => setSent(true));
  };

  const add = (g: Group) => {
    const n = rows[g.key];
    setRows({ ...rows, [g.key]: n + 1 });
    requestAnimationFrame(() => {
      const row = panel.current?.querySelector<HTMLElement>(`[data-row="${g.key}.${n}"]`);
      row?.querySelector<HTMLElement>("input, .sel")?.focus({ preventScroll: true });
      if (row && motionOk()) gsap.from(row, { opacity: 0, y: 32, duration: 0.7, ease: "expo.out", clearProps: "transform,opacity" });
      ScrollTrigger.refresh();
    });
  };
  /** Takes one entry out and moves those after it up. */
  const drop = (g: Group, n: number) => {
    setData((d) => {
      const out = { ...d };
      for (let i = n; i < rows[g.key]; i++)
        g.fields.forEach((f) => {
          out[`${g.key}.${i}.${f.k}`] = d[`${g.key}.${i + 1}.${f.k}`] ?? "";
        });
      return out;
    });
    setWrong({});
    setRows({ ...rows, [g.key]: rows[g.key] - 1 });
    requestAnimationFrame(() => {
      panel.current?.querySelector<HTMLElement>(`[data-add="${g.key}"]`)?.focus();
      ScrollTrigger.refresh();
    });
  };

  const summary = (i: number) => {
    const k = APPLICATION[i].sum;
    if (!k) return "";
    return k === ROLE ? (role === "any" ? t.any : (items.find((x) => x.slug === role)?.title ?? "")) : val(k);
  };

  const fields = (g: Group, at: string) => (
    <div className="cform ag__grid" data-cols={g.cols}>
      {g.fields
        .filter((f) => !f.when || f.when[1].includes(val(`${at}.${f.when[0]}`)))
        .map((f) => {
          const id = `${at}.${f.k}`;
          return <Field key={id} f={f} id={id} value={val(id)} onChange={(v) => answer(id, v)} wrong={wrong[id]} items={items} cv={cv} setCv={setCv} />;
        })}
    </div>
  );

  return (
    <section className="sec apl" id="apply">
      <header className="apl__top">
        <nav className="dh__crumbs" aria-label={a.common.breadcrumb}>
          <ol>
            <li>
              <a href={`/${locale}`}>{a.common.home}</a>
            </li>
            <li>
              <a href={`/${locale}/careers`}>{c.title}</a>
            </li>
            {job && (
              <li>
                <a href={`/${locale}/careers/${job.slug}`}>{job.title}</a>
              </li>
            )}
            <li aria-current="page">{t.label}</li>
          </ol>
        </nav>
        <h1 className="h2">{job ? job.title : t.lines.join(" ")}</h1>
        {job && (
          <p className="apl__facts">
            <span>{job.dept}</span>
            <span>{job.part ? c.jobs.part : c.jobs.full}</span>
            <span>{job.hours}</span>
          </p>
        )}
      </header>

      <div className="apl__sheet">
        <ol className="apl__rail">
          {APPLICATION.map((p, i) => {
            const state = sent || i < step ? "done" : i === step ? "now" : i <= reached ? "seen" : "later";
            const inner = (
              <>
                <span className="apl__n">{pad(i + 1)}</span>
                <span className="apl__t">
                  {p.title[locale]}
                  <small>{state === "done" ? summary(i) || t.done : p.about[locale]}</small>
                </span>
                {state === "done" && <Icon name="check" size={18} stroke={2} className="apl__tick" />}
              </>
            );
            return (
              <li key={p.key} data-state={state} aria-current={state === "now" ? "step" : undefined}>
                {!sent && i !== step && i <= reached ? (
                  <button type="button" onClick={() => (i < step ? goTo(i) : forward(i))}>
                    {inner}
                  </button>
                ) : (
                  <div>{inner}</div>
                )}
              </li>
            );
          })}
        </ol>

        <form
          className="apl__panel"
          ref={panel}
          onSubmit={(e) => {
            e.preventDefault();
            forward(step + 1);
          }}
          noValidate
          aria-label={t.label}
        >
          {!sent && (
            <span className="apl__bar" aria-hidden>
              <span style={{ transform: `scaleX(${(step + 1) / APPLICATION.length})` }} />
            </span>
          )}
          <div className="apl__body" ref={body}>
            {sent ? (
              <div className="apl__done">
                <h2 tabIndex={-1} ref={head}>
                  {t.sent}
                  {val("you.name") && (
                    <>
                      {locale === "ar" ? "، " : ", "}
                      <bdi>{val("you.name").trim().split(/\s+/)[0]}</bdi>
                    </>
                  )}
                  .
                </h2>
                <p>{t.sentText}</p>
                <Cta href={`/${locale}/careers#vacancies`} reveal="none">
                  {t.again}
                </Cta>
              </div>
            ) : (
              <>
                <header className="apl__head">
                  <h2 tabIndex={-1} ref={head}>
                    {part.title[locale]}
                  </h2>
                  <p>
                    <b>
                      <bdi>{step + 1}</bdi>
                    </b>{" "}
                    {t.of} <bdi>{APPLICATION.length}</bdi>
                  </p>
                </header>
                <div className="apl__groups" data-part={part.key}>
                  {part.groups.filter(show).map((g) =>
                    g.many ? (
                      <div className="ag" key={g.key}>
                        {g.hint && !rows[g.key] && <p className="ag__hint af">{g.hint[locale]}</p>}
                        {Array.from({ length: rows[g.key] }, (_, n) => (
                          <div className="ag__row" role="group" aria-label={`${g.title![locale]} ${n + 1}`} data-row={`${g.key}.${n}`} key={n}>
                            <div className="ag__head" data-same={rows[g.key] === 1 && g.title![locale] === part.title[locale]}>
                              <h3>
                                {g.title![locale]} {rows[g.key] > 1 && <bdi>{n + 1}</bdi>}
                              </h3>
                              {n >= g.many!.min && (
                                <button type="button" className="tlink" onClick={() => drop(g, n)}>
                                  {t.remove}
                                </button>
                              )}
                            </div>
                            {fields(g, `${g.key}.${n}`)}
                          </div>
                        ))}
                        {rows[g.key] < g.many.max && (
                          <button type="button" className="ag__add" data-add={g.key} onClick={() => add(g)}>
                            <span aria-hidden>+</span>
                            <span className="tlink">{g.many.add[locale]}</span>
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="ag" role={g.title ? "group" : undefined} aria-label={g.title?.[locale]} key={g.key}>
                        {g.title && (
                          <div className="ag__head">
                            <h3>{g.title[locale]}</h3>
                          </div>
                        )}
                        {fields(g, g.key)}
                      </div>
                    ),
                  )}
                </div>
                <footer className="apl__foot">
                  {step > 0 && (
                    <button type="button" className="tlink" onClick={() => goTo(step - 1)}>
                      {t.back}
                    </button>
                  )}
                  <Cta type="submit" reveal="none">
                    {step < LAST ? t.next : t.send}
                  </Cta>
                </footer>
              </>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
