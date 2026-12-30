"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { achievementsDictionaries, boardFigures, CATEGORIES, type Achievement, type Category } from "@/lib/achievements";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";
import { SecHead } from "../about/parts";
import { Roll } from "./Roll";
import { startAt } from "../frames";

/** Half a ring, from `from` to `to` (0 to 1), with a hair of ground left between neighbours. */
const R = 78;
const arc = (from: number, to: number) => {
  const at = (t: number) => `${(100 - R * Math.cos(Math.PI * t)).toFixed(2)} ${(100 - R * Math.sin(Math.PI * t)).toFixed(2)}`;
  const hair = 0.005;
  return `M${at(from ? from + hair : 0)}A${R} ${R} 0 0 1 ${at(to < 1 ? to - hair : 1)}`;
};

/** Every card reads the same way: what it counts, the figure, the picture of it. */
function Card({ label, value, wide, children }: { label: string; value: number | string; wide?: boolean; children: React.ReactNode }) {
  return (
    <article className={`stc${wide ? " stc--wide" : ""}`}>
      <div aria-live="polite">
        <h3 className="stc__label">{label}</h3>
        <p className="stc__num">
          <Roll value={value} />
        </p>
      </div>
      <div className="stc__pic">{children}</div>
    </article>
  );
}

/**
 * 02 · Statistics: a board of small cards. The first two are counted from the
 * achievements above and lead back to them: a category opens it in the
 * timeline, a block goes to its own achievement. The others are the hospital's
 * yearly figures, the same ones the About page gives.
 */
export function Statistics({ items, onPick, onCategory }: { items: Achievement[]; onPick: (slug: string) => void; onCategory: (c: Category) => void }) {
  const { locale, ready, rtl } = useSite();
  const a = achievementsDictionaries[locale];
  const f = boardFigures(locale);
  const board = useRef<HTMLDivElement>(null);
  const [cat, setCat] = useState<Category | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [tip, setTip] = useState<string | null>(null);

  const n = (c: Category) => items.filter((x) => x.cat === c).length;
  const years = [...new Set(items.map((x) => x.year))].sort();
  const now = years[years.length - 1];
  const most = Math.max(...f.year.items.map((x) => x.value));
  const plus = (v: number) => (rtl ? `+${v}` : `${v}+`);
  const slices = CATEGORIES.map((c, i) => {
    const before = CATEGORIES.slice(0, i).reduce((sum, x) => sum + n(x), 0);
    return { c, d: arc(before / items.length, (before + n(c)) / items.length) };
  });

  // Each card rises in and its chart draws itself; both go back on the way up (L-067).
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = gsap.utils.toArray<HTMLElement>(".stc", board.current);
        cards.forEach((el) => (el.dataset.in = "false"));
        gsap.set(cards, { y: 56, opacity: 0 });
        const show = (els: Element[], on: boolean) => {
          els.forEach((el) => ((el as HTMLElement).dataset.in = String(on)));
          gsap.to(els, { y: on ? 0 : 56, opacity: on ? 1 : 0, duration: on ? 0.9 : 0.4, ease: on ? "expo.out" : "power2.in", stagger: on ? 0.09 : 0, overwrite: true });
        };
        ScrollTrigger.batch(cards, { start: startAt(84), onEnter: (els) => show(els, true), onLeaveBack: (els) => show(els, false) });
        return () => cards.forEach((el) => delete el.dataset.in);
      });
    },
    { scope: board, dependencies: [ready] },
  );

  const mouse = (fn: () => void) => (e: React.PointerEvent) => e.pointerType === "mouse" && fn();

  return (
    <section className="sec av-st" id="statistics">
      <SecHead index="02" label={a.stats.label} lines={a.stats.lines} />

      <div className="stb" ref={board}>
        <Card label={cat ? a.cats[cat] : a.stats.all} value={cat ? n(cat) : items.length}>
          <svg className="st-ring" viewBox="8 8 184 92" aria-hidden>
            {slices.map(({ c, d }, i) => (
              <path
                key={c}
                d={d}
                pathLength={100}
                data-cat={c}
                data-dim={!!cat && cat !== c}
                style={{ "--i": i } as React.CSSProperties}
                onPointerEnter={mouse(() => setCat(c))}
                onPointerLeave={mouse(() => setCat(null))}
                onClick={() => onCategory(c)}
              />
            ))}
          </svg>
          <ul className="st-key">
            {CATEGORIES.map((c) => (
              <li key={c}>
                <button
                  type="button"
                  data-cat={c}
                  aria-label={`${a.stats.go}: ${a.cats[c]}, ${n(c)}`}
                  onPointerEnter={mouse(() => setCat(c))}
                  onPointerLeave={mouse(() => setCat(null))}
                  onFocus={() => setCat(c)}
                  onBlur={() => setCat(null)}
                  onClick={() => onCategory(c)}
                >
                  <span className="st-key__sw" aria-hidden />
                  <b>{n(c)}</b>
                  <span>{a.cats[c]}</span>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card label={`${a.stats.fresh} ${year ?? now}`} value={items.filter((x) => x.year === (year ?? now)).length}>
          <div className="st-yrs">
            {years.map((y, i) => (
              <div key={y} className="st-yr" data-on={cat ? undefined : y === (year ?? now)} onPointerEnter={() => setYear(y)} onPointerLeave={() => setYear(null)}>
                <div className="st-yr__col">
                  {items
                    .filter((x) => x.year === y)
                    .map((x, k) => (
                      <button
                        key={x.slug}
                        type="button"
                        className="st-blk"
                        data-on={cat ? x.cat === cat : undefined}
                        style={{ "--i": i + k } as React.CSSProperties}
                        aria-label={`${a.stats.go}: ${x.title}, ${x.year}`}
                        onPointerEnter={() => setTip(x.slug)}
                        onPointerLeave={() => setTip(null)}
                        onFocus={() => {
                          setTip(x.slug);
                          setYear(y);
                        }}
                        onBlur={() => {
                          setTip(null);
                          setYear(null);
                        }}
                        onClick={() => onPick(x.slug)}
                      >
                        <span />
                        {tip === x.slug && (
                          <span className="st-tip" data-edge={i < 2 ? "start" : i > years.length - 3 ? "end" : undefined}>
                            {x.title}
                          </span>
                        )}
                      </button>
                    ))}
                </div>
                <span className="st-yr__n">{y}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card label={a.stats.happy} value={`${f.satisfaction}%`}>
          {/* A hundred patients, and how many of them were satisfied. */}
          <svg className="st-ppl" viewBox="0 0 238 126" aria-hidden>
            {Array.from({ length: 100 }, (_, i) => {
              const row = Math.floor(i / 20);
              const col = i % 20;
              return (
                <path
                  key={i}
                  data-on={i < f.satisfaction}
                  style={{ "--i": col + row } as React.CSSProperties}
                  transform={`translate(${col * 12} ${row * 26})`}
                  d="M5 0a3.4 3.4 0 1 1 0 6.8A3.4 3.4 0 0 1 5 0ZM0 13a5 5 0 0 1 10 0v9H0Z"
                />
              );
            })}
          </svg>
        </Card>

        <Card wide label={a.stats.last} value={f.year.of}>
          <ul className="st-bars">
            {f.year.items.map((x, i) => (
              <li key={x.label}>
                <span>{x.label}</span>
                <span className="st-bars__track" aria-hidden>
                  <span style={{ "--w": x.value / most, "--i": i } as React.CSSProperties} />
                </span>
                <b dir="ltr">{x.value.toLocaleString("en-US")}</b>
              </li>
            ))}
          </ul>
        </Card>

        <Card label={a.stats.team} value={plus(f.doctors + f.nurses)}>
          <dl className="st-two">
            <div>
              <dt>
                <Icon name="stethoscope" size={20} />
                {a.stats.doctors}
              </dt>
              <dd dir="ltr">{plus(f.doctors)}</dd>
            </div>
            <div>
              <dt>
                <Icon name="syringe" size={20} />
                {a.stats.nurses}
              </dt>
              <dd dir="ltr">{f.nurses}</dd>
            </div>
          </dl>
          <div className="st-split" aria-hidden>
            <span style={{ flexGrow: f.doctors }} />
            <span style={{ flexGrow: f.nurses }} />
          </div>
        </Card>
      </div>
    </section>
  );
}
