"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { DEPARTMENT_IMAGES, MEDIA_IMAGES, SERVICE_IMAGES, TOPIC_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { Cta, Photo } from "../../ui";
import { FilmScreen } from "../FilmScreen";
import { motionOk, useMedia, useMediaHref } from "../parts";
import { Meta, PlayMark, pick, useEntrance, type Head } from "./shared";

/** Stand-in stills, one per video shown here. */
const STILLS: Record<string, string> = {
  "before-surgery": SERVICE_IMAGES[4],
  "inside-nicu": DEPARTMENT_IMAGES.neonatal,
  "heart-attack-signs": MEDIA_IMAGES.news["world-heart-day"],
  "mri-prep": SERVICE_IMAGES[3],
  "emergency-day": TOPIC_IMAGES.emergency.src,
};

/** `only` must name videos that have a still above. Videos: the chosen one fills the section, the others wait along its foot. Choosing one brings its picture up from there; Play opens the player. */
export function Videos({ index, only, head }: { index: string; only?: string[]; head?: Head }) {
  const m = useMedia();
  const v = m.videos;
  const href = useMediaHref();
  const root = useRef<HTMLElement>(null);
  const items = pick(v.items, only ?? Object.keys(STILLS), 5);
  const [[at, was], setPair] = useState([0, 0]);
  const [open, setOpen] = useState(false);
  const turn = (i: number) => setPair(([a]) => [i, a]);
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
      .from(q(".mv__list li"), { y: 80, autoAlpha: 0, stagger: 0.09 }, 0.5);
  });

  return (
    <section className="mv" id="videos" ref={root}>
      <div className="mv__stage" aria-hidden>
        {items.map((it, i) => (
          <div key={it.slug} className="mv__still" data-on={i === at} data-was={i === was}>
            <Photo src={STILLS[it.slug]} sizes="100vw" />
          </div>
        ))}
        <span className="mv__veil" />
      </div>
      <div className="mv__in">
        <SecHead index={index} label={head?.label ?? v.room.eyebrow} lines={head?.lines ?? v.room.lines}>
          <Cta href={href("videos")}>{v.all}</Cta>
        </SecHead>
        <div className="mv__now" aria-live="polite">
          <button type="button" className="mv__play" onClick={() => setOpen(true)} aria-label={`${v.play}: ${cur.title}`}>
            <PlayMark />
          </button>
          <div className="mv__words">
            <h3>{cur.title}</h3>
            <Meta items={[v.series[cur.series].name, <bdi key="l">{cur.length}</bdi>]} />
          </div>
        </div>
        <ul className="mv__list">
          {items.map((it, i) => (
            <li key={it.slug}>
              <button type="button" aria-pressed={i === at} onClick={() => i !== at && turn(i)}>
                <span className="mv__thumb">
                  <Photo src={STILLS[it.slug]} sizes="280px" />
                  <bdi>{it.length}</bdi>
                </span>
                <span>{it.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {open && <FilmScreen items={items} at={at} card={(i) => root.current!.querySelectorAll<HTMLElement>(".mv__thumb")[i]} onTurn={turn} onClose={() => setOpen(false)} />}
    </section>
  );
}
