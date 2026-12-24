"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { slugOf } from "@/lib/directory";
import { GROUPS, doctorsDictionaries, doctorsOf, type Group } from "@/lib/ourDoctors";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta } from "../ui";
import { Title, useAbout } from "../about/parts";
import { Filter } from "../media/parts";

/**
 * Meet the doctors: a row of portraits side by side, one open. Point at one
 * (or tap it, or reach it with the keyboard) and it widens while the last one
 * narrows. Under each photo, never on it, sits its name: upright in the narrow
 * ones, and with the specialty and the way to the doctor's own page in the open one;
 * a click anywhere on the open one goes there too. On a phone
 * the row becomes a list of names, the open one with its photo.
 */
export function Meet() {
  const { locale, ready } = useSite();
  const router = useRouter();
  const page = (name: string) => `/${locale}/doctors/${slugOf(name)}`;
  const t = doctorsDictionaries[locale];
  const common = useAbout().common;
  const all = useMemo(() => doctorsOf(locale), [locale]);
  const [group, setGroup] = useState<Group | "all">("all");
  const list = group === "all" ? all : all.filter((d) => d.group === group);
  const [open, setOpen] = useState(all[0].id);
  const [moved, setMoved] = useState(false); // after the first change of filter, the row deals itself in again
  const on = list.some((d) => d.id === open) ? open : list[0]?.id;
  const root = useRef<HTMLElement>(null);

  // The portraits rise in one after another as the page opens; opacity and position only, so they are reachable from the start.
  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from(".dr", { opacity: 0, y: 72, duration: 1.2, ease: "expo.out", stagger: 0.06, delay: 0.25, clearProps: "opacity,transform" });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="drs" ref={root}>
      <nav className="drs__crumbs" aria-label={common.breadcrumb}>
        <ol>
          <li>
            <a href={`/${locale}`}>{common.home}</a>
          </li>
          <li>
            <span aria-current="page">{t.title}</span>
          </li>
        </ol>
      </nav>

      <header className="ab-head drs__head">
        <div>
          <BrandLabel>{t.label}</BrandLabel>
          <Title as="h1" lines={t.lines} className="h2" />
        </div>
        <p className="ab-head__lead">{t.lead}</p>
      </header>

      <div className="drs__filter">
        <Filter
          label={t.filter}
          value={group}
          options={[{ key: "all" as const, label: t.all }, ...GROUPS.map((g) => ({ key: g, label: t.groups[g] }))]}
          onChange={(g) => {
            setGroup(g);
            setMoved(true);
          }}
        />
      </div>

      <ul className="drs__row" key={group} data-moved={moved || undefined}>
        {list.map((d, i) => {
          const is = d.id === on;
          return (
            <li
              key={d.id}
              className="dr"
              data-on={is}
              style={{ "--i": i } as React.CSSProperties}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(d.id)}
              // A mouse goes straight to the page (it opened the portrait on the way); a tap opens a closed one first; the keyboard has the link itself.
              onClick={(e) => {
                const mouse = (e.nativeEvent as PointerEvent).pointerType === "mouse";
                if ((mouse || is) && e.detail && !(e.target as Element).closest("a")) router.push(page(d.name));
                else setOpen(d.id);
              }}
            >
              <span className="dr__photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={d.photo} alt="" loading={i < 4 ? "eager" : "lazy"} />
              </span>
              <div className="dr__band">
                <h2 className="dr__name">
                  <button type="button" aria-expanded={is} aria-controls={`dr-${d.id}`} onFocus={() => setOpen(d.id)}>
                    {d.name}
                  </button>
                </h2>
                <div className="dr__more" id={`dr-${d.id}`}>
                  <p className="dr__role">{d.role}</p>
                  <Cta href={page(d.name)} reveal="none" size="sm" tone="light" tabIndex={is ? undefined : -1}>
                    {t.open}
                  </Cta>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
