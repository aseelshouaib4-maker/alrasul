"use client";

import { useEffect, useRef, useState } from "react";
import type { Episode } from "@/lib/media";
import { DOCTOR_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Cta, LogoMark, Photo } from "../../ui";
import { useMedia, useMediaHref } from "../parts";
import { PlayMark, two, useEntrance, type Head } from "./shared";

const BARS = 84;
const height = (i: number, seed: number) => Math.round(18 + 80 * Math.abs(Math.sin(i * 0.7 + seed) * Math.cos(i * 0.23 + seed * 2)));
const clock = (s: number) => `${two(Math.floor(s / 60))}:${two(Math.floor(s % 60))}`;
const SEEK = { en: "Place in the episode", ar: "الموضع في الحلقة" };

/**
 * The player inside an open episode. There is no recording yet, so Play only
 * runs the clock and the wave; put an <audio> behind it when the files come.
 */
export function Player({ ep, live }: { ep: Episode; live: boolean }) {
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

/**
 * Podcasts: the show's cover on one side, its latest episodes on the other. The
 * episode's number stands small before the title on every row, so nothing
 * moves when a row opens and its player unfolds under the title, level with the wave.
 */
export function Podcasts({ index, only, head, cover = DOCTOR_IMAGES[1] }: { index: string; only?: number[]; head?: Head; cover?: string }) {
  const m = useMedia();
  const p = m.podcasts;
  const href = useMediaHref();
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState(0);
  // `only`: episode numbers; they keep the order of the list, newest first.
  const items = only ? p.items.filter((ep) => only.includes(ep.n)) : p.items.slice(0, 4);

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
        <ol>
          {items.map((ep, i) => (
            <li key={ep.n} className="mp__ep" data-on={i === at}>
              <button type="button" className="mp__row" aria-expanded={i === at} onClick={() => setAt(i === at ? -1 : i)}>
                <span className="mp__n" aria-label={`${p.ep} ${ep.n}`}>
                  {two(ep.n)}
                </span>
                <span className="mp__what">
                  <b>{ep.title}</b>
                  <span>{ep.guest}</span>
                </span>
                <span className="mp__min">
                  {ep.minutes} {m.common.min}
                  <PlayMark />
                </span>
              </button>
              <div className="mp__fold" inert={i !== at}>
                <div>
                  <Player ep={ep} live={i === at} />
                </div>
              </div>
            </li>
          ))}
        </ol>
        <Cta href={href("podcasts")} className="mp__all">
          {m.hub.podcasts.all}
        </Cta>
      </div>
      <div className="mp__cover">
        <span className="mp__back" />
        <span className="mp__photo">
          <Photo src={cover} sizes="(max-width: 899px) 100vw, 40vw" />
        </span>
        <div className="mp__name">
          <LogoMark height={30} />
          <h3>{p.show.name}</h3>
          <p>
            {p.show.facts[0].value} {p.show.facts[0].label}
          </p>
        </div>
      </div>
    </section>
  );
}
