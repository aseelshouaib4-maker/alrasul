"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import type { Article } from "@/lib/media";
import { ARTICLE_PHOTOS } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Cta, LogoMark, Photo } from "../../ui";
import { motionOk, useDetailHref, useMedia, useMediaHref } from "../parts";
import { Swipe } from "./Swipe";
import { Line, Meta, pick, useEntrance, type Head } from "./shared";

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
 * The papers on phones: one whole card each, with its photo, title and summary,
 * to swipe through. Nothing waits for a pointer.
 */
function Deck({ items }: { items: { it: Article; label: string; photo: string; to: string }[] }) {
  const m = useMedia();
  return (
    <div className="mr__deck">
      <Swipe n={items.length} className="mr__cards">
        {items.map(({ it, label, photo, to }) => (
          <li key={it.slug}>
            <a className="mr__card" href={to}>
              <span className="mr__shot">
                <Photo src={photo} sizes="90vw" />
              </span>
              <span className="mr__words">
                <small>
                  <b>{label}</b>
                  {it.date}
                </small>
                <h3>{it.title}</h3>
                <p>{it.abstract}</p>
                <span className="mr__end">
                  <strong>
                    {m.hub.readArticle}
                    <Line d="arrow" />
                  </strong>
                  <span>{m.common.minRead(it.minutes)}</span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </Swipe>
    </div>
  );
}

/**
 * Scientific articles: titles on one side, the paper itself on the other. Point
 * at a title and its paper comes to the front. Without a pointer, and on
 * tablets, the first tap opens the summary under the title; phones get the Deck.
 * `own` is for a doctor's page: that doctor's papers instead of the hospital's, with a photo each.
 * There the pile stays on tablets too, above the titles, and a tap brings the paper forward.
 */
export function Research({ index, own, head }: { index: string; own?: (Article & { photo: string })[]; head?: Head }) {
  const m = useMedia();
  const { rtl } = useSite();
  const href = useMediaHref();
  const page = useDetailHref();
  // A doctor's sample has no page of its own yet.
  const detail = (kind: "articles", slug: string) => (own ? href(kind) : page(kind, slug));
  const photo = (it: Article) => own?.find((x) => x.slug === it.slug)?.photo ?? ARTICLE_PHOTOS[it.slug];
  const root = useRef<HTMLElement>(null);
  const items: Article[] = own ?? pick(m.articles.items, undefined, 5);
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
    tl.from(q(".mr__card, .mh-turn"), { y: 60, autoAlpha: 0, stagger: 0.1 }, 0);
  });

  const go = (e: React.MouseEvent, i: number) => {
    // Only a pointer that hovers has already seen the paper.
    if (matchMedia("(hover: hover) and (min-width: 900px)").matches || i === at) return;
    e.preventDefault();
    show(i);
    // A doctor's pile stands above the titles on small screens: bring it back if it has scrolled away.
    const desk = own && root.current?.querySelector(".mr__desk");
    if (desk && desk.getBoundingClientRect().top < 0) desk.scrollIntoView({ block: "start", behavior: motionOk() ? "smooth" : "auto" });
  };
  const cur = items[at];
  const old = items[was];

  return (
    <section className={own ? "sec mr mr--own" : "sec mr"} id="articles" ref={root}>
      <SecHead index={index} label={head?.label ?? m.hub.articles.eyebrow} lines={head?.lines ?? [m.hub.articles.lines.join(" ")]}>
        {!own && <Cta className="mh-top" href={href("articles")}>{m.hub.articles.all}</Cta>}
      </SecHead>
      <Deck items={items.map((it) => ({ it, label: own ? it.kind : m.articles.fields[it.field], photo: photo(it), to: detail("articles", it.slug) }))} />
      {!own && <Cta className="mh-end" href={href("articles")}>{m.hub.articles.all}</Cta>}
      <div className="mr__grid">
        <ol>
          {items.map((it, i) => (
            <li key={it.slug} className="mr__row" data-on={i === at}>
              <a href={detail("articles", it.slug)} onPointerEnter={(e) => e.pointerType === "mouse" && matchMedia("(min-width: 900px)").matches && show(i)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(i)} onClick={(e) => go(e, i)}>
                <span className="mr__field">{own ? it.by : m.articles.fields[it.field]}</span>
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
                <Photo src={photo(cur)} sizes="200px" />
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
