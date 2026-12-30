"use client";

import { useEffect, useRef, useState } from "react";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Cta } from "../../ui";
import { EpisodeList, newest, SeriesCover, useSeries } from "../hub/Podcasts";
import { useEntrance } from "../hub/shared";
import { useMedia, useMediaHref } from "../parts";
import "../hub/hub.css";
import "./archives.css";

const STEP = 6;
export const PODCASTS = {
  en: { series: "Our series", find: "Find a series to follow.", latest: "Newest episodes", just: "Just published." },
  ar: { series: "سلاسلنا", find: "اختر سلسلة تتابعها.", latest: "أحدث الحلقات", just: "نُشرت حديثًا." },
};

/** The podcasts page: every series as a cover that opens its own page, then the newest episodes of all of them. `index` and `label`: the two sections' numbers and the first one's label when they stand on another page (a doctor's). */
export function PodcastsArchive({ index = ["01", "02"], label }: { index?: [string, string]; label?: string }) {
  const m = useMedia();
  const { locale } = useSite();
  const w = PODCASTS[locale];
  const href = useMediaHref();
  const series = useSeries();
  const all = newest(series);
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const focusFrom = useRef<number | null>(null);
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(STEP);
  // After Load more, the focus moves to the first new episode.
  useEffect(() => {
    const i = focusFrom.current;
    if (i === null) return;
    focusFrom.current = null;
    list.current?.children[i]?.querySelector("button")?.focus({ preventScroll: true });
  }, [shown]);

  useEntrance(
    root,
    (tl, q) => {
      tl.from(q(".mp__back"), { scaleY: 0, duration: 1.2, ease: "expo.inOut", stagger: 0.1 })
        .from(q(".mp__photo"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut", stagger: 0.1 }, 0.1)
        .from(q(".mp__name"), { y: 50, autoAlpha: 0, stagger: 0.1, clearProps: "transform" }, 0.8)
        .from(q(".ps__shelf li > p"), { autoAlpha: 0, stagger: 0.1 }, 1);
    },
    "top 80%",
  );

  return (
    <div className="mh">
      <section className="sec ps__shelved" id="series" ref={root}>
        <SecHead index={index[0]} label={label ?? w.series} lines={[w.find]} />
        <ul className="ps__shelf">
          {series.map((s) => (
            <li key={s.slug}>
              <SeriesCover s={s} href={`${href("podcasts")}/${s.slug}`} sizes="(max-width: 899px) 100vw, 24vw" />
              <p>{s.text}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="sec ps__list" id="episodes">
        <SecHead index={index[1]} label={w.latest} lines={[w.just]} />
        <div>
          <p className="sr-only" aria-live="polite">
            {m.common.count(Math.min(shown, all.length), all.length)}
          </p>
          <EpisodeList items={all.slice(0, shown)} at={at} onToggle={(i) => setAt(i === at ? -1 : i)} from={list} />
          {shown < all.length && (
            <Cta
              type="button"
              reveal="none"
              className="ar__more"
              onClick={() => {
                focusFrom.current = shown;
                setShown(shown + STEP);
              }}
            >
              {m.common.loadMore}
            </Cta>
          )}
        </div>
      </section>
    </div>
  );
}
