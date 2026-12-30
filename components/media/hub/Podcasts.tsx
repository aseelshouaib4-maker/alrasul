"use client";

import { useEffect, useRef, useState } from "react";
import { seriesOf, type Episode, type PodcastSeries } from "@/lib/media";
import { SERIES_COVERS } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Cta, LogoMark, Photo } from "../../ui";
import { useMedia, useMediaHref } from "../parts";
import { Meta, PlayMark, two, useEntrance, type Head } from "./shared";

const BARS = 84;
const height = (i: number, seed: number) => Math.round(18 + 80 * Math.abs(Math.sin(i * 0.7 + seed) * Math.cos(i * 0.23 + seed * 2)));
const clock = (s: number) => `${two(Math.floor(s / 60))}:${two(Math.floor(s % 60))}`;
const SEEK = { en: "Place in the episode", ar: "الموضع في الحلقة" };

/**
 * The player inside an open episode. There is no recording yet, so Play only
 * runs the clock and the wave; put an <audio> behind it when the files come.
 */
export function Player({ ep, live }: { ep: Omit<Episode, "text">; live: boolean }) {
  const m = useMedia();
  const { locale } = useSite();
  const total = ep.minutes * 60;
  const [sec, setSec] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!live) setOn(false);
  }, [live]);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setSec((s) => Math.min(total, s + 1)), 1000);
    return () => clearInterval(t);
  }, [on, total]);

  return (
    <div className="mp__player">
      <button type="button" className="mp__play" onClick={() => setOn(!on)} aria-label={`${on ? m.videos.pause : m.videos.play}: ${ep.title}`} data-on={on}>
        <PlayMark on={on} />
      </button>
      <span className="mp__wave">
        {Array.from({ length: BARS }, (_, i) => (
          <i key={i} data-p={i / BARS < sec / total ? "" : undefined} style={{ height: `${height(i, ep.n)}%` }} />
        ))}
        <input type="range" min={0} max={total} value={sec} onChange={(e) => setSec(Number(e.target.value))} aria-label={SEEK[locale]} aria-valuetext={`${clock(sec)} / ${clock(total)}`} />
      </span>
      <bdi className="mp__time" dir="ltr">
        <b>{clock(sec)}</b> / {clock(total)}
      </bdi>
    </div>
  );
}

export const COUNT = { en: (n: number) => `${n} episodes`, ar: (n: number) => (n <= 10 ? `${n} حلقات` : `${n} حلقة`) };

export const useSeries = () => seriesOf(useMedia().podcasts);
export type Listed = PodcastSeries["items"][number] & { s: PodcastSeries };
/** The episodes of these series together, newest first. */
export const newest = (series: PodcastSeries[]): Listed[] => series.flatMap((s) => s.items.map((ep) => ({ ...ep, s }))).sort((a, b) => b.at.localeCompare(a.at));
const ABOUT = { en: "About this episode", ar: "عن هذه الحلقة" };

/**
 * Episodes as rows, the same wherever they are listed: the number stands small before
 * the title, and the open row holds its player, level with the wave. `named` says which
 * series each belongs to, `at` is the open row (-1: none).
 */
export function EpisodeList({ items, at, onToggle, named = true, from }: { items: Listed[]; at: number; onToggle: (i: number) => void; named?: boolean; from?: React.RefObject<HTMLOListElement | null> }) {
  const m = useMedia();
  const { locale } = useSite();
  const href = useMediaHref();
  return (
    <ol ref={from}>
      {items.map((ep, i) => (
        <li key={`${ep.s.slug}-${ep.n}`} className="mp__ep" data-on={i === at}>
          <button type="button" className="mp__row" aria-expanded={i === at} onClick={() => onToggle(i)}>
            <span className="mp__n" aria-label={`${m.podcasts.ep} ${ep.n}`}>
              {two(ep.n)}
            </span>
            <span className="mp__what">
              <b>{ep.title}</b>
              <Meta items={named ? [<strong key="series">{ep.s.name}</strong>, ep.guest] : [ep.guest]} />
            </span>
            <span className="mp__min">
              {ep.minutes} {m.common.min}
              <PlayMark />
            </span>
          </button>
          <div className="mp__fold" inert={i !== at}>
            <div>
              <Player ep={ep} live={i === at} />
              <a className="mp__more" href={`${href("podcasts")}/${ep.s.slug}-${ep.n}`} aria-label={`${ABOUT[locale]}: ${ep.title}`}>
                {ABOUT[locale]}
              </a>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** The cover of one series: its photo, the light blue block behind and its name on a white card. */
export function SeriesCover({ s, href, sizes, as: Name = "h3" }: { s: PodcastSeries; href?: string; sizes: string; as?: "h2" | "h3" }) {
  const { locale } = useSite();
  return (
    <div className="mp__cover">
      <span className="mp__back" />
      <span className="mp__photo">
        <Photo src={SERIES_COVERS[s.slug]} sizes={sizes} />
      </span>
      <div className="mp__name">
        <LogoMark height={30} />
        <div>
          <Name>{href ? <a href={href}>{s.name}</a> : s.name}</Name>
          <p>{COUNT[locale](s.count)}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Podcasts: the newest episodes of every series on one side, each naming its
 * series; on the other, the cover of the series whose episode is open. The
 * episode's number stands small before the title on every row, so nothing
 * moves when a row opens and its player unfolds under the title, level with the wave.
 * `only` names episodes of the main show; `cover` puts one photo in place of the series' own.
 */
export function Podcasts({ index, only, head, cover }: { index: string; only?: number[]; head?: Head; cover?: string }) {
  const m = useMedia();
  const { locale } = useSite();
  const series = useSeries();
  const href = useMediaHref();
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  // `only`: episode numbers; they keep the order of the list, newest first.
  const all = newest(series);
  const items = only ? all.filter((ep) => ep.s.slug === "health" && only.includes(ep.n)) : all.slice(0, 4);
  // The cover stays on the last series opened when every row is closed.
  const [shown, setShown] = useState(items[0].s.slug);
  const toggle = (i: number) => {
    setAt(i === at ? -1 : i);
    setShown(items[i].s.slug);
  };
  const covers = series.filter((s) => items.some((ep) => ep.s.slug === s.slug));

  useEntrance(root, (tl, q) => {
    tl.from(q(".mp__back"), { scaleY: 0, duration: 1.3, ease: "expo.inOut" })
      .from(q(".mp__photo"), { clipPath: "inset(0% 0% 0% 100%)", duration: 1.3, ease: "expo.inOut" }, 0.1)
      .from(q(".mp__name"), { y: 70, autoAlpha: 0 }, 0.9)
      .from(q(".mp__ep"), { y: 40, autoAlpha: 0, stagger: 0.09 }, 0.4)
      .from(q(".mp__ep[data-on=true] .mp__wave i"), { scaleY: 0, duration: 0.8, stagger: { amount: 0.7 } }, 0.8);
  });

  return (
    <section className="sec mp" id="podcasts" ref={root}>
      <div className="mp__side">
        <SecHead index={index} label={head?.label ?? m.hub.podcasts.eyebrow} lines={head?.lines ?? [m.hub.podcasts.lines.join(" ")]} />
        <EpisodeList items={items} at={at} onToggle={toggle} />
        <Cta href={href("podcasts")} className="mp__all">
          {m.hub.podcasts.all}
        </Cta>
      </div>
      <div className="mp__cover">
        <span className="mp__back" />
        <span className="mp__photo">
          {cover ? (
            <Photo src={cover} sizes="(max-width: 899px) 100vw, 40vw" />
          ) : (
            covers.map((s) => (
              <span key={s.slug} className="mp__art" data-on={s.slug === shown}>
                <Photo src={SERIES_COVERS[s.slug]} sizes="(max-width: 899px) 100vw, 40vw" />
              </span>
            ))
          )}
        </span>
        <div className="mp__name">
          <LogoMark height={30} />
          {covers.map((s) => (
            <div key={s.slug} className="mp__show" data-on={s.slug === shown} aria-hidden={s.slug !== shown}>
              <h3>{s.name}</h3>
              <p>{COUNT[locale](s.count)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
