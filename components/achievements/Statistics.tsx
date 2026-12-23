"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { achievementsDictionaries, CATEGORIES, type Achievement, type Category } from "@/lib/achievements";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Filter, motionOk } from "../media/parts";
import { Roll } from "./Roll";

type Mode = "cat" | "year";
type Focus = { cat?: Category; year?: number } | null;

/**
 * 02 · Statistics: one block for each achievement, built up like a wall. The
 * blocks stand by category, and fly into the years they were earned in when
 * asked. Point at a category or a column and the rest step back while the big
 * figure (the guide's Number pattern, v1.3 page 58: yellow, what it counts,
 * the period) rolls to that part's own count. A block names its achievement,
 * and choosing it goes to that one in the timeline above.
 */
export function Statistics({ items, onPick }: { items: Achievement[]; onPick: (slug: string) => void }) {
  const { locale, ready } = useSite();
  const a = achievementsDictionaries[locale];
  const root = useRef<HTMLDivElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const [mode, setMode] = useState<Mode>("cat");
  const [focus, setFocus] = useState<Focus>(null);
  const [tip, setTip] = useState<string | null>(null);

  const years = [...new Set(items.map((x) => x.year))].sort();
  const period = `${years[0]}–${years[years.length - 1]}`;
  const groups: { key: Category | number; name: string; of: Achievement[] }[] =
    mode === "cat"
      ? CATEGORIES.map((c) => ({ key: c, name: a.cats[c], of: items.filter((x) => x.cat === c) }))
      : years.map((y) => ({ key: y, name: String(y), of: CATEGORIES.flatMap((c) => items.filter((x) => x.year === y && x.cat === c)) }));
  const rows = Math.max(...CATEGORIES.map((c) => items.filter((x) => x.cat === c).length));
  const span = 12 / groups.length;

  const inFocus = (x: Achievement) => !focus || (focus.cat ? x.cat === focus.cat : x.year === focus.year);
  const count = items.filter(inFocus).length;

  const rearrange = (m: Mode) => {
    if (m === mode) return;
    if (motionOk()) flip.current = Flip.getState(root.current!.querySelectorAll(".av-blk"));
    setTip(null);
    setFocus(null);
    setMode(m);
  };
  useLayoutEffect(() => {
    if (!flip.current) return;
    Flip.from(flip.current, { duration: 0.9, ease: "expo.inOut", stagger: 0.018, overwrite: true });
    flip.current = null;
    gsap.fromTo(root.current!.querySelectorAll(".av-st__col > *"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.55, stagger: 0.02, ease: "power2.out", overwrite: true });
  }, [mode]);

  // The wall goes up block by block, and comes down again on the way back (L-067).
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(gsap.utils.toArray(".av-blk__in", root.current), {
          yPercent: -160,
          opacity: 0,
          duration: 0.8,
          ease: "expo.out",
          stagger: 0.045,
          scrollTrigger: { trigger: ".av-st__wall", start: "top 74%", toggleActions: "play none none reverse" },
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  const isOn = (k: Category | number) => (typeof k === "number" ? focus?.year === k : focus?.cat === k);
  const aim = (k: Category | number): Focus => (typeof k === "number" ? { year: k } : { cat: k });
  /** Pointing previews; a press keeps it (so touch works too), and a second press lets go. */
  const held = useRef<Focus>(null);
  const watch = (k: Category | number) => ({
    "aria-pressed": isOn(k),
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setFocus(aim(k)),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && setFocus(held.current),
    onClick: () => {
      const same = held.current && JSON.stringify(held.current) === JSON.stringify(aim(k));
      held.current = same ? null : aim(k);
      setFocus(held.current);
    },
  });

  return (
    <section className="sec av-st" id="statistics">
      <SecHead index="02" label={a.stats.label} lines={a.stats.lines}>
        <div data-reveal="">
          <Filter
            tone="dark"
            label={a.stats.by}
            value={mode}
            options={[
              { key: "cat", label: a.stats.cat },
              { key: "year", label: a.stats.year },
            ]}
            onChange={(m) => {
              held.current = null;
              rearrange(m);
            }}
          />
        </div>
      </SecHead>

      <div className="av-st__grid" ref={root}>
        <div className="av-st__side">
          <div aria-live="polite">
            <Roll value={count} className="av-st__num" />
            <p className="av-st__what">{focus?.cat ? a.cats[focus.cat] : a.stats.unit}</p>
            <p className="av-st__when" dir="ltr">
              {focus?.year ?? period}
            </p>
          </div>
        </div>

        <div className="av-st__chart">
          <div className="av-st__wall" style={{ "--rows": rows } as React.CSSProperties}>
            {items.map((x) => {
              const g = groups.findIndex((y) => y.of.includes(x));
              const k = groups[g].of.indexOf(x);
              return (
                <button
                  key={x.slug}
                  type="button"
                  className="av-blk"
                  data-cat={x.cat}
                  data-dim={!inFocus(x)}
                  data-edge={g === 0 ? "start" : g === groups.length - 1 ? "end" : undefined}
                  style={{ gridColumn: `${g * span + 1} / span ${span}`, gridRow: rows - k }}
                  aria-label={`${a.stats.go}: ${x.title}, ${x.year}`}
                  onPointerEnter={() => setTip(x.slug)}
                  onPointerLeave={() => setTip(null)}
                  onFocus={() => setTip(x.slug)}
                  onBlur={() => setTip(null)}
                  onClick={() => onPick(x.slug)}
                >
                  <span className="av-blk__in" />
                  {tip === x.slug && (
                    <span className="av-blk__tip">
                      <span>{x.year}</span>
                      {x.title}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <div className="av-st__cols">
            {groups.map((g) => (
              <button key={g.key} type="button" className="av-st__col" style={{ gridColumn: `span ${span}` }} {...watch(g.key)}>
                <span className="av-st__cn">{g.of.length}</span>
                <span>{g.name}</span>
              </button>
            ))}
          </div>
          {/* Standing by year, the colours need their key; by category, the columns are named already. */}
          <ul className="av-st__key" data-show={mode === "year"}>
            {CATEGORIES.map((c) => (
              <li key={c}>
                <button type="button" data-cat={c} {...watch(c)}>
                  <span className="av-st__sw" aria-hidden />
                  {a.cats[c]}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
