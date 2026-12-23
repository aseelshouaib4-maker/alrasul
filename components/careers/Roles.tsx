"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { careersDictionaries, FIELDS, type Field, type Vacancy } from "@/lib/careers";
import { CAREERS_FOCUS, CAREERS_IMAGES, CAREERS_TALL } from "@/lib/testImages";
import { getLenis } from "@/lib/lenis";
import { useSite } from "../SiteContext";
import { Cta, Photo } from "../ui";
import { Icon } from "../icons";
import { SecHead } from "../about/parts";
import { motionOk, useFlipList, useListReveal } from "../media/parts";
import { travel } from "../departments/parts";
import { Art } from "./art";

/**
 * An open position, slid in over the page: what it is, and the way to apply. A
 * native dialog, so the keyboard stays inside it and Escape closes it. On
 * "Apply" the sheet itself becomes the application's page (a view transition).
 */
function RoleSheet({ role, onClose }: { role: Vacancy | null; onClose: () => void }) {
  const { locale } = useSite();
  const t = careersDictionaries[locale].jobs;
  const box = useRef<HTMLDialogElement>(null);
  const [leaving, setLeaving] = useState(false);
  const router = useRouter();
  const to = role && `/${locale}/careers/apply/${role.slug}`;

  useEffect(() => {
    if (!role) return;
    box.current?.showModal();
    router.prefetch(`/${locale}/careers/apply/${role.slug}`);
    getLenis()?.stop();
    return () => getLenis()?.start();
  }, [role, router, locale]);

  const leave = () => {
    if (leaving) return;
    const done = () => {
      box.current?.close();
      setLeaving(false);
      onClose();
    };
    if (!motionOk()) return done();
    setLeaving(true);
    setTimeout(done, 380);
  };
  const apply = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    travel(router.push, to!, box.current, "apply-panel");
  };

  if (!role) return null;
  const photo = CAREERS_IMAGES[role.slug];
  return (
    <dialog
      className="rs"
      ref={box}
      data-leaving={leaving || undefined}
      aria-labelledby="rs-t"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault();
        leave();
      }}
      onClick={(e) => e.target === box.current && leave()}
    >
      <div className="rs__in">
        <button type="button" className="rs__x" onClick={() => leave()} aria-label={t.close}>
          <Icon name="close" size={22} />
        </button>
        {photo && (
          <div className="rs__ph" style={{ "--at": CAREERS_FOCUS[role.slug] } as React.CSSProperties}>
            <Photo src={photo} sizes="(max-width: 599px) 100vw, 480px" />
          </div>
        )}
        <div className="rs__body">
          <h2 id="rs-t">{role.title}</h2>
          <p>{role.line}</p>
          <dl>
            <div>
              <dt>{t.needs}</dt>
              <dd>{role.needs}</dd>
            </div>
            <div>
              <dt>{t.hours}</dt>
              <dd>{role.hours}</dd>
            </div>
            <div>
              <dt>{t.type}</dt>
              <dd>{role.part ? t.part : t.full}</dd>
            </div>
          </dl>
          <Cta reveal="none" href={to!} onClick={apply}>
            {t.apply}
          </Cta>
        </div>
      </div>
    </dialog>
  );
}

type Sort = "new" | "old" | "name";
type View = "grid" | "list";

/**
 * A position on its card. Every line of words starts on one edge: department
 * and date, name, a line about the work, "View job". The far edge holds the
 * department's icon at the head and the terms at the foot.
 */
function Card({ x, top, onOpen }: { x: Vacancy; top?: boolean; onOpen: () => void }) {
  const { locale } = useSite();
  const t = careersDictionaries[locale].jobs;
  return (
    <article className={top ? "jc jc--top" : "jc"}>
      <div className="jc__ph" style={{ "--at": CAREERS_FOCUS[x.slug], "--tall": CAREERS_TALL[x.slug] } as React.CSSProperties} aria-hidden>
        <Photo src={CAREERS_IMAGES[x.slug]} sizes={top ? "(max-width: 699px) 100vw, 40vw" : "(max-width: 599px) 100vw, 240px"} />
      </div>
      <div className="jc__body">
        <div className="jc__by">
          <p className="jc__facts">
            <b>{x.dept}</b>
            <time dateTime={x.posted}>{x.date}</time>
          </p>
          <Icon name={x.icon} size={top ? 44 : 30} stroke={1.5} />
        </div>
        <h3>
          <button type="button" aria-haspopup="dialog" onClick={onOpen}>
            {x.title}
          </button>
        </h3>
        <p className="jc__line">{x.line}</p>
        <div className="jc__foot">
          <span className="jc__go" aria-hidden>
            {t.view}
          </span>
          <p className="jc__facts">
            <span>{x.part ? t.part : t.full}</span>
            <span>{x.hours}</span>
          </p>
        </div>
      </div>
    </article>
  );
}

/**
 * 02 · Open positions. The one the hospital needs most stands at the head, on a
 * large card (`urgent` in lib/careers.ts). Under it the others, two wide cards
 * to a row: choose a field of work, an order, or one card to a row, and the
 * cards move to their new places. A card opens its position beside the page;
 * the last one is for whoever finds nothing on the list, and always stays.
 */
export function Roles({ items }: { items: Vacancy[] }) {
  const { locale } = useSite();
  const c = careersDictionaries[locale];
  const t = c.jobs;
  const [field, setField] = useState<Field | "all">("all");
  const [sort, setSort] = useState<Sort>("new");
  const [view, setView] = useState<View>("grid");
  const [open, setOpen] = useState<Vacancy | null>(null);
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const top = items.find((x) => x.urgent);
  const shown = items
    .filter((x) => x !== top && (field === "all" || x.field === field))
    .sort((a, b) => (sort === "name" ? a.title.localeCompare(b.title, locale) : (sort === "new" ? 1 : -1) * b.posted.localeCompare(a.posted)));
  const change = useFlipList(list, `${field} ${sort} ${view}`);
  useListReveal(root, ".jc", locale);

  const pick = (k: Field | "all") => {
    if (k === field) return;
    const cards = [...(list.current?.querySelectorAll<HTMLElement>(":scope > [data-field]") ?? [])];
    change(() => setField(k), k === "all" ? [] : cards.filter((el) => el.dataset.field !== k));
  };

  return (
    <section className="sec rj" id="vacancies" ref={root}>
      <SecHead index="02" label={t.label} lines={t.lines} />
      {top && <Card x={top} top onOpen={() => setOpen(top)} />}

      <div className="rj__bar" data-reveal="">
        <div className="rj__tabs" role="group" aria-label={t.filter}>
          {(["all", ...FIELDS] as const).map((k) => (
            <button key={k} type="button" aria-pressed={field === k} onClick={() => pick(k)}>
              {c.fields[k]}
            </button>
          ))}
        </div>
        <div className="rj__view" role="group" aria-label={t.layout}>
          {(["grid", "list"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} aria-label={t[v]} title={t[v]} onClick={() => v !== view && change(() => setView(v))}>
              <Icon name={v} size={20} stroke={1.75} />
            </button>
          ))}
        </div>
        <label className="rj__sort">
          <span>{t.sort}</span>
          <select value={sort} onChange={(e) => change(() => setSort(e.target.value as Sort))}>
            {(["new", "old", "name"] as const).map((k) => (
              <option key={k} value={k}>
                {t.sorts[k]}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" size={16} stroke={1.75} />
        </label>
      </div>

      <ul className="jc__grid" data-view={view} ref={list}>
        {shown.map((x) => (
          <li key={x.slug} data-field={x.field}>
            <Card x={x} onOpen={() => setOpen(x)} />
          </li>
        ))}
        <li key="other">
          <article className="jc">
            <div className="jc__ph jc__ph--art" aria-hidden>
              <Art name="form" />
            </div>
            <div className="jc__body">
              <div className="jc__by">
                <p className="jc__facts">
                  <b>{t.otherDept}</b>
                </p>
                <Icon name="file-text" size={30} stroke={1.5} />
              </div>
              <h3>
                <a href={`/${locale}/careers/apply`}>{t.other}</a>
              </h3>
              <p className="jc__line">{t.otherText}</p>
              <div className="jc__foot">
                <span className="jc__go" aria-hidden>
                  {t.otherView}
                </span>
              </div>
            </div>
          </article>
        </li>
      </ul>
      <RoleSheet role={open} onClose={() => setOpen(null)} />
    </section>
  );
}
