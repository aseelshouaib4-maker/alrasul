"use client";

import { useEffect, useRef, useState } from "react";
import { seriesOf, type Episode, type PodcastSeries } from "@/lib/media";
import { getLenis } from "@/lib/lenis";
import { SERIES_COVERS } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Cta, LogoMark, Photo } from "../../ui";
import { motionOk, useMedia, useMediaHref } from "../parts";
import { Meta, PlayMark, two, useEntrance, type Head } from "./shared";

const BARS = 84;
const height = (i: number, seed: number) => Math.round(18 + 80 * Math.abs(Math.sin(i * 0.7 + seed) * Math.cos(i * 0.23 + seed * 2)));
const clock = (s: number) => `${two(Math.floor(s / 60))}:${two(Math.floor(s % 60))}`;
const SEEK = { en: "Place in the episode", ar: "الموضع في الحلقة" };

/**
 * The player inside an open episode. There is no recording yet, so Play only
 * runs the clock and the wave; put an <audio> behind it when the files come.
 * `held` is for a section that keeps the clock itself, as the phones' cards do.
 */
type Held = { sec: number; setSec: (s: number) => void; on: boolean; setOn: (on: boolean) => void };
export function Player({ ep, live, held }: { ep: Omit<Episode, "text">; live: boolean; held?: Held }) {
  const m = useMedia();
  const { locale } = useSite();
  const total = ep.minutes * 60;
  const [ownSec, setOwnSec] = useState(0);
  const [ownOn, setOwnOn] = useState(false);
  const { sec, setSec, on, setOn } = held ?? { sec: ownSec, setSec: setOwnSec, on: ownOn, setOn: setOwnOn };
  useEffect(() => {
    if (!live) setOwnOn(false);
  }, [live]);
  useEffect(() => {
    if (!ownOn) return;
    const t = setInterval(() => setOwnSec((s) => Math.min(total, s + 1)), 1000);
    return () => clearInterval(t);
  }, [ownOn, total]);

  return (
    <div className="mp__player" data-playing={on}>
      <button type="button" className="mp__play" onClick={() => setOn(!on)} aria-label={`${on ? m.videos.pause : m.videos.play}: ${ep.title}`} data-on={on}>
        <PlayMark on={on} />
      </button>
      <span className="mp__wave">
        {Array.from({ length: BARS }, (_, i) => (
          <i key={i} data-p={i / BARS < sec / total ? "" : undefined} style={{ height: `${height(i, ep.n)}%`, "--i": i } as React.CSSProperties} />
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

/**
 * Phones: one episode a row: the series' cover, the date, the number and title, and a small
 * Play button. Playing one opens the full player with its wave inside its row; nothing but
 * the link in there leaves the page. One plays at a time, and each keeps its place.
 */
function EpisodeRows({ items }: { items: Listed[] }) {
  const m = useMedia();
  const { locale } = useSite();
  const href = useMediaHref();
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(-1);
  const [on, setOn] = useState(false);
  const [secs, setSecs] = useState<number[]>(() => items.map(() => 0));
  const put = (i: number, f: (s: number) => number) => setSecs((all) => all.map((s, k) => (k === i ? Math.min(items[i].minutes * 60, f(s)) : s)));
  // As in Player: no recording yet, so Play only runs the clock.
  useEffect(() => {
    if (!on || open < 0) return;
    const t = setInterval(() => put(open, (s) => s + 1), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, open]);
  // The player opens under the row: where that is below the screen, the page comes up to show it.
  useEffect(() => {
    const el = panel.current;
    if (open < 0 || !el) return;
    const below = el.getBoundingClientRect().bottom + 16 - innerHeight;
    if (below <= 0) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(scrollY + below);
    else scrollBy({ top: below, behavior: motionOk() ? "smooth" : "auto" });
  }, [open]);

  const play = (i: number) => {
    setOn(i === open ? !on : true);
    setOpen(i);
  };
  const look = (i: number) => {
    if (i !== open) setOn(false);
    setOpen(i === open && !on ? -1 : i);
  };
  return (
    <ul className="mc__list">
      {items.map((ep, i) => {
        const playing = on && open === i;
        return (
          <li key={`${ep.s.slug}-${ep.n}`} className="mc" data-open={open === i}>
            {/* The cover and the title play too; the button says it to the keyboard and to screen readers. */}
            <span className="mc__pic" onClick={() => play(i)}>
              <Photo src={SERIES_COVERS[ep.s.slug]} sizes="120px" />
            </span>
            <div className="mc__in">
              <div className="mc__to" onClick={() => play(i)}>
                <Meta items={[ep.date, ep.s.name]} />
                <h3>
                  {ep.n}. {ep.title}
                </h3>
              </div>
              <div className="mc__foot">
                <button type="button" className="mc__play" aria-pressed={playing} aria-label={`${playing ? m.videos.pause : m.videos.play}: ${ep.title}`} onClick={() => play(i)}>
                  <PlayMark on={playing} />
                  <span>{secs[i] ? <bdi dir="ltr">{clock(secs[i])}</bdi> : locale === "ar" ? `${ep.minutes} ${m.common.min}` : `${ep.minutes}m`}</span>
                </button>
                <button type="button" className="mc__more" aria-expanded={open === i} aria-label={`${ABOUT[locale]}: ${ep.title}`} onClick={() => look(i)}>
                  <svg viewBox="0 0 24 24" aria-hidden>
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="19" cy="12" r="2" />
                  </svg>
                </button>
              </div>
            </div>
            {open === i && (
              <div className="mc__now" ref={panel}>
                <Player ep={ep} live held={{ sec: secs[i], setSec: (s) => put(i, () => s), on, setOn }} />
                <a className="mc__about" href={`${href("podcasts")}/${ep.s.slug}-${ep.n}`}>
                  {ABOUT[locale]}
                </a>
              </div>
            )}
          </li>
        );
      })}
    </ul>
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
 * Phones get EpisodeRows.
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
      .from(q(".mc"), { y: 60, autoAlpha: 0, stagger: 0.1 }, 0)
      .from(q(".mp__ep[data-on=true] .mp__wave i"), { scaleY: 0, duration: 0.8, stagger: { amount: 0.7 } }, 0.8);
  });

  return (
    <section className="sec mp mp--hub" id="podcasts" ref={root}>
      <div className="mp__side">
        <SecHead index={index} label={head?.label ?? m.hub.podcasts.eyebrow} lines={head?.lines ?? [m.hub.podcasts.lines.join(" ")]} />
        <EpisodeList items={items} at={at} onToggle={toggle} />
        <EpisodeRows items={items} />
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
