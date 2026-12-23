"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { achievementsDictionaries, CATEGORIES, type Achievement, type Category } from "@/lib/achievements";
import { ACHIEVEMENT_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Photo } from "../ui";
import { Icon } from "../icons";
import { SecHead } from "../about/parts";
import { Filter, motionOk, useFlipList } from "../media/parts";
import { Roll } from "./Roll";

/**
 * 01 · All achievements, as a strip you drag through time. The photos carry
 * the guide's Achievement pattern (v1.3, page 20): a block of colour rising
 * from behind the photo's corner, then a band along its foot, taking turns.
 * The colour is the category's, the same as in the statistics. Above it, the year
 * rolls as you go, and the rail (yellow, L-071) shows how far along you are.
 * The strip is an ordinary sideways scroller, so touch, trackpad and the
 * arrow keys all work; the mouse can also drag it.
 */
export function Timeline({
  items,
  cat,
  setCat,
  target,
  onArrive,
}: {
  items: Achievement[];
  cat: Category | "all";
  setCat: (c: Category | "all") => void;
  /** the slug to bring up, asked for by the statistics */
  target: string | null;
  onArrive: () => void;
}) {
  const { locale, rtl } = useSite();
  const a = achievementsDictionaries[locale];
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const shown = cat === "all" ? items : items.filter((x) => x.cat === cat);
  const last = shown.length - 1;
  const change = useFlipList(list, cat);

  const max = () => (track.current ? track.current.scrollWidth - track.current.clientWidth : 0);

  const onScroll = useCallback(() => {
    const m = max();
    const p = m > 2 ? Math.min(1, Math.abs(track.current!.scrollLeft) / m) : 0;
    rail.current?.style.setProperty("--p", String(p));
    if (m > 2) setAt(Math.round(p * last));
  }, [last]);

  // A new category starts again from its newest.
  useEffect(() => {
    track.current?.scrollTo({ left: 0 });
    rail.current?.style.setProperty("--p", "0");
    setAt(0);
  }, [cat]);

  const go = useCallback(
    (i: number) => {
      const el = track.current;
      const k = Math.max(0, Math.min(last, i));
      const m = max();
      if (!el || m <= 2) {
        rail.current?.style.setProperty("--p", String(last ? k / last : 0));
        return setAt(k);
      }
      const left = (rtl ? -1 : 1) * m * (k / last);
      gsap.killTweensOf(el, "scrollLeft");
      if (motionOk()) gsap.to(el, { scrollLeft: left, duration: 0.9, ease: "expo.out" });
      else el.scrollLeft = left;
    },
    [last, rtl],
  );

  useEffect(() => {
    if (!target || cat !== "all") return;
    go(items.findIndex((x) => x.slug === target));
    onArrive();
  }, [target, cat, items, go, onArrive]);

  // Drag with the mouse; let go and it glides on a little.
  const drag = useRef({ on: false, x: 0, left: 0, v: 0 });
  const down = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    gsap.killTweensOf(track.current, "scrollLeft");
    drag.current = { on: true, x: e.clientX, left: track.current!.scrollLeft, v: 0 };
    track.current!.setPointerCapture(e.pointerId);
    track.current!.dataset.drag = "true";
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.on) return;
    d.v = e.movementX;
    track.current!.scrollLeft = d.left - (e.clientX - d.x);
  };
  const up = () => {
    const d = drag.current;
    if (!d.on) return;
    d.on = false;
    const el = track.current!;
    delete el.dataset.drag;
    if (motionOk() && Math.abs(d.v) > 2) gsap.to(el, { scrollLeft: el.scrollLeft - Math.max(-280, Math.min(280, d.v * 14)), duration: 0.9, ease: "power3.out" });
  };

  const years = [...new Set(shown.map((x) => x.year))].map((y) => ({ y, i: shown.findIndex((x) => x.year === y) }));
  const year = shown[Math.min(at, last)].year;

  return (
    <section className="sec av-tl" id="all">
      <SecHead index="01" label={a.all.label} lines={a.all.lines}>
        <div data-reveal="">
          <Filter
            label={a.all.filter}
            value={cat}
            options={(["all", ...CATEGORIES] as const).map((k) => ({ key: k, label: a.cats[k], n: k === "all" ? items.length : items.filter((x) => x.cat === k).length }))}
            onChange={(k) =>
              change(
                () => setCat(k),
                k === "all" ? [] : [...(list.current?.children ?? [])].filter((el) => (el as HTMLElement).dataset.cat !== k),
              )
            }
          />
        </div>
      </SecHead>

      <div className="av-tl__bar" data-reveal="">
        <Roll value={year} className="av-tl__year" />
        <div className="av-tl__rail" ref={rail}>
          <span className="av-tl__line" aria-hidden />
          {years.map(({ y, i }) => (
            <button key={y} type="button" className="av-tl__tick" style={{ "--at": last ? i / last : 0 } as React.CSSProperties} aria-current={y === year ? "true" : undefined} onClick={() => go(i)}>
              {y}
            </button>
          ))}
        </div>
        <div className="av-tl__arrows">
          <button type="button" className="srv__btn" aria-label={a.all.prev} disabled={at === 0} onClick={() => go(at - 1)}>
            <Icon name="chevron-left" size={22} />
          </button>
          <button type="button" className="srv__btn" aria-label={a.all.next} disabled={at >= last} onClick={() => go(at + 1)}>
            <Icon name="chevron-right" size={22} />
          </button>
        </div>
      </div>

      <div
        className="av-tl__track"
        ref={track}
        role="region"
        aria-label={a.all.strip}
        tabIndex={0}
        onScroll={onScroll}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <ul className="av-tl__list" ref={list}>
          {shown.map((x, i) => (
            <li key={x.slug} className="av-card" data-cat={x.cat} data-form={items.indexOf(x) % 2 ? "band" : "block"} data-on={at === i}>
              <div className="av-card__in" data-reveal="">
                <div className="av-card__ph">
                  <span className="av-card__mark" aria-hidden />
                  <Photo src={ACHIEVEMENT_IMAGES.items[x.slug]} sizes="(max-width: 899px) 70vw, 26vw" />
                </div>
                <h3 className="av-card__title">{x.title}</h3>
                <p className="av-card__team">
                  <span className="sr-only">{`${x.year} · ${a.cats[x.cat]} · `}</span>
                  {x.team}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
