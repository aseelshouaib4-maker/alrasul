"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { VIDEO_STILLS } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { Cta, Photo } from "../../ui";
import { FilmScreen } from "../FilmScreen";
import { motionOk, useDetailHref, useMedia, useMediaHref } from "../parts";
import { Meta, PlayMark, pick, useEntrance, type Head } from "./shared";
import { Swipe } from "./Swipe";

/** The five shown on the Media page. */
const FIVE = ["before-surgery", "inside-nicu", "heart-attack-signs", "mri-prep", "emergency-day"];

/** Videos: the chosen one fills the section, the others wait along its foot. Choosing one brings its picture up from there; Play opens the player.
 *  Phones: tall cards to swipe; pressing one opens the player out of it. */
export function Videos({ index, only, head }: { index: string; only?: string[]; head?: Head }) {
  const m = useMedia();
  const v = m.videos;
  const href = useMediaHref();
  const detail = useDetailHref();
  const root = useRef<HTMLElement>(null);
  const items = pick(v.items, only ?? FIVE, 5);
  const [[at, was], setPair] = useState([0, 0]);
  const [open, setOpen] = useState(false);
  const turn = (i: number) => {
    setPair(([a]) => [i, a]);
    // Where the others are a row to swipe, the chosen one comes to its middle, so the next ones show.
    const row = root.current?.querySelector(".mv__list");
    const reels = root.current?.querySelector(".mv__reels");
    if (reels?.clientWidth) {
      const step = reels.children[i].getBoundingClientRect().left - reels.children[at].getBoundingClientRect().left;
      reels.scrollBy({ left: step, behavior: motionOk() ? "smooth" : "auto" });
    }
    if (!row || row.scrollWidth <= row.clientWidth + 1) return;
    const a = row.children[i].getBoundingClientRect();
    const b = row.getBoundingClientRect();
    row.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: motionOk() ? "smooth" : "auto" });
  };
  const cur = items[at];

  useLayoutEffect(() => {
    if (at === was || !motionOk()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".mv__still[data-on=true]", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" });
      gsap.fromTo(".mv__still[data-on=true] .photo__in", { scale: 1.25 }, { scale: 1, duration: 1.7, ease: "expo.out" });
      gsap.fromTo(".mv__words > *", { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", stagger: 0.07, delay: 0.45 });
    }, root);
    return () => ctx.revert();
  }, [at, was]);

  useEntrance(root, (tl, q) => {
    tl.from(q(".mv__still[data-on=true] .photo__in"), { scale: 1.3, duration: 2.2 })
      .from(q(".mv__now > *"), { y: 50, autoAlpha: 0, stagger: 0.1 }, 0.3)
      .from(q(".mv__list li"), { y: 80, autoAlpha: 0, stagger: 0.09 }, 0.5)
      .from(q(".mv__reels > li"), { y: 80, autoAlpha: 0, stagger: 0.12 }, 0);
  });

  return (
    <section className="mv" id="videos" ref={root}>
      <div className="mv__stage" aria-hidden>
        {items.map((it, i) => (
          <div key={it.slug} className="mv__still" data-on={i === at} data-was={i === was}>
            <Photo src={VIDEO_STILLS[it.slug]} sizes="100vw" />
          </div>
        ))}
        <span className="mv__veil" />
      </div>
      <div className="mv__in">
        <SecHead index={index} label={head?.label ?? v.room.eyebrow} lines={head?.lines ?? v.room.lines}>
          <Cta className="mh-top" href={href("videos")}>{v.all}</Cta>
        </SecHead>
        <div className="mv__now" aria-live="polite">
          <button type="button" className="mv__play" onClick={() => setOpen(true)} aria-label={`${v.play}: ${cur.title}`}>
            <PlayMark />
          </button>
          <div className="mv__words">
            <h3>
              <a href={detail("videos", cur.slug)}>{cur.title}</a>
            </h3>
            <Meta items={[v.series[cur.series].name, <bdi key="l">{cur.length}</bdi>]} />
          </div>
        </div>
        <ul className="mv__list">
          {items.map((it, i) => (
            <li key={it.slug}>
              <button type="button" aria-pressed={i === at} onClick={() => i !== at && turn(i)}>
                <span className="mv__thumb">
                  <Photo src={VIDEO_STILLS[it.slug]} sizes="280px" />
                  <bdi>{it.length}</bdi>
                </span>
                <span>{it.title}</span>
              </button>
            </li>
          ))}
        </ul>
        <Swipe n={items.length} className="mv__reels">
          {items.map((it, i) => (
            <li key={it.slug}>
              <button
                type="button"
                className="mv__reel"
                aria-label={`${v.play}: ${it.title}`}
                onClick={() => {
                  setPair([i, at]);
                  setOpen(true);
                }}
              >
                <Photo src={VIDEO_STILLS[it.slug]} sizes="80vw" />
                <bdi>{it.length}</bdi>
                <span className="mv__go">
                  <PlayMark />
                </span>
                <span className="mv__name">
                  <small>{v.series[it.series].name}</small>
                  <b>{it.title}</b>
                </span>
              </button>
            </li>
          ))}
        </Swipe>
        <Cta className="mh-end" href={href("videos")}>{v.all}</Cta>
      </div>
      {open && <FilmScreen items={items} at={at} card={(i) => {
        const reel = root.current!.querySelectorAll<HTMLElement>(".mv__reel")[i];
        return reel.offsetWidth ? reel : root.current!.querySelectorAll<HTMLElement>(".mv__thumb")[i];
      }} onTurn={turn} onClose={() => setOpen(false)} />}
    </section>
  );
}
