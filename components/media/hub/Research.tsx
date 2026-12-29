"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import type { Article } from "@/lib/media";
import { MEDIA_IMAGES, SERVICE_IMAGES, DEPARTMENT_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Cta, LogoMark, Photo } from "../../ui";
import { motionOk, useDetailHref, useMedia, useMediaHref } from "../parts";
import { Line, Meta, pick, useEntrance, type Head } from "./shared";

/** One stand-in photo per article shown here, until the hospital sends its own. */
const PHOTOS: Record<string, string> = {
  ...MEDIA_IMAGES.articles,
  "low-dose-ct": SERVICE_IMAGES[3],
  "diabetes-clinic": DEPARTMENT_IMAGES.outpatient,
  "valve-procedure": SERVICE_IMAGES[4],
  "surgical-checklist": DEPARTMENT_IMAGES.operations,
  "sepsis-bundle": DEPARTMENT_IMAGES["intensive-care"],
  "anaemia-pregnancy": DEPARTMENT_IMAGES.laboratory,
};

/** The words of one paper. Its title is in the list beside it, so it is not said twice. */
function Page({ it }: { it: Article }) {
  const m = useMedia();
  return (
    <>
      <span className="mr__top">
        <LogoMark height={28} />
        <span>{it.date}</span>
      </span>
      <span className="mr__kind">{it.kind}</span>
      <span className="mr__label">{m.detail.summary}</span>
      <span className="mr__abs">{it.abstract}</span>
      <span className="mr__foot">
        <Meta items={[it.by, m.common.minRead(it.minutes)]} />
      </span>
    </>
  );
}

/**
 * Scientific articles: titles on one side, the paper itself on the other. Point
 * at a title and its paper comes to the front. Without a pointer, and on small
 * screens, the first tap opens the summary under the title.
 * `only` (slugs, in order) and `head` are for the same section on a doctor's page.
 */
export function Research({ index, only, head }: { index: string; only?: string[]; head?: Head }) {
  const m = useMedia();
  const { rtl } = useSite();
  const href = useMediaHref();
  const detail = useDetailHref();
  const root = useRef<HTMLElement>(null);
  const items = pick(m.articles.items, only, 5);
  const [[at, was], setPair] = useState([0, 0]);
  const show = (i: number) => setPair(([a]) => (a === i ? [a, a] : [i, a]));

  useLayoutEffect(() => {
    if (at === was || !motionOk()) return;
    const q = gsap.utils.selector(root);
    const s = rtl ? -1 : 1;
    const ctx = gsap.context(() => {
      gsap.fromTo(q(".mr__sheet"), { xPercent: 40 * s, y: -26, rotate: 8 * s }, { xPercent: 0, y: 0, rotate: 0, duration: 0.8, ease: "expo.out" });
      gsap.fromTo(q(".mr__sheet"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12, ease: "none" });
      gsap.fromTo(q(".mr__sheet .photo__in"), { scale: 1.25 }, { scale: 1, duration: 1.3, ease: "expo.out" });
      gsap.fromTo(q(".mr__pile"), { rotate: (i: number) => (i ? 1 : -1) }, { rotate: (i: number) => (i ? -2.4 : 2.2) * s, duration: 0.9, ease: "expo.out" });
    }, root);
    return () => ctx.revert();
  }, [at, was, rtl]);

  useEntrance(root, (tl, q) => {
    tl.from(q(".mr__row"), { y: 44, autoAlpha: 0, stagger: 0.08 })
      .from(q(".mr__desk"), { y: 130, autoAlpha: 0, duration: 1.4 }, 0.5);
  });

  const go = (e: React.MouseEvent, i: number) => {
    // Only a pointer that hovers has already seen the paper.
    if (matchMedia("(hover: hover) and (min-width: 900px)").matches || i === at) return;
    e.preventDefault();
    show(i);
  };
  const cur = items[at];
  const old = items[was];

  return (
    <section className="sec mr" id="articles" ref={root}>
      <SecHead index={index} label={head?.label ?? m.hub.articles.eyebrow} lines={head?.lines ?? [m.hub.articles.lines.join(" ")]}>
        <Cta href={href("articles")}>{m.hub.articles.all}</Cta>
      </SecHead>
      <div className="mr__grid">
        <ol>
          {items.map((it, i) => (
            <li key={it.slug} className="mr__row" data-on={i === at}>
              <a href={detail("articles", it.slug)} onPointerEnter={(e) => e.pointerType === "mouse" && show(i)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(i)} onClick={(e) => go(e, i)}>
                <span className="mr__field">{m.articles.fields[it.field]}</span>
                <h3>{it.title}</h3>
              </a>
              <div className="mr__fold">
                <div>
                  <p>{it.abstract}</p>
                  <a className="mr__read" href={detail("articles", it.slug)} tabIndex={i === at ? undefined : -1}>
                    {m.hub.readArticle}
                    <Line d="arrow" />
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="mr__side" aria-hidden>
          <div className="mr__desk">
            <span className="mr__pile" />
            <span className="mr__pile" />
            {at !== was && (
              <span className="mr__under">
                <Page it={old} />
              </span>
            )}
            <span className="mr__sheet" key={at}>
              <Page it={cur} />
              <span className="mr__strip">
                <Photo src={PHOTOS[cur.slug]} sizes="200px" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
