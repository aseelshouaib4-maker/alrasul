"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import type { TopicRef } from "@/lib/media";
import { MEDIA_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Cta, LogoMark, Photo } from "../ui";
import { Icon, type IconName } from "../icons";
import { SecHead } from "../about/parts";
import { Cover, FIELD_TONES, NewsCard, Wave, motionOk, pad, useDetailHref, useMedia, useMediaHref } from "./parts";

const replay = "play none none reverse";
type Head = { index: string; label: string; lines: string[] };

/* ===========================================================================
   Overview 01 · News: the newest story on one large photo, its headline on a
   frosted band across the foot, and the four before it in a list beside it,
   each a small photo with its headline and date. The list is as tall as the
   photo: first line with first line, last with last.
   =========================================================================== */
export function NewsPanels() {
  const m = useMedia();
  const n = m.news;
  const href = useMediaHref();
  const detail = useDetailHref();
  const { ready } = useSite();
  const root = useRef<HTMLElement>(null);
  const [lead, ...rest] = n.items.slice(0, 5);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: ".nw", start: "top 80%", toggleActions: replay }, defaults: { ease: "expo.out" } })
          .from(".nw__lead", { clipPath: "inset(100% 0% 0% 0% round 24px)", duration: 1.2, ease: "expo.inOut" }, 0)
          .from(".nw__lead .photo__in", { scale: 1.25, duration: 1.8 }, 0.2)
          .from(".nw__band", { yPercent: 100, duration: 1.1 }, 0.75)
          .from(".nw__more > h3, .nw__item", { y: 36, opacity: 0, duration: 1, stagger: 0.09 }, 0.45);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec mhub-news" id="news" ref={root}>
      <SecHead index="01" label={m.hub.news.eyebrow} lines={m.hub.news.lines}>
        <a className="tlink mall" href={href("news")} data-reveal="">
          {m.hub.news.all}
        </a>
      </SecHead>
      <div className="nw">
        <a className="nw__lead" href={detail("news", lead.slug)}>
          <Photo src={MEDIA_IMAGES.news[lead.slug]} sizes="(max-width: 899px) 100vw, 62vw" />
          <div className="nw__band">
            <span className="nw__cat">{n.cats[lead.cat]}</span>
            <h3 className="nw__title">{lead.title}</h3>
            <span className="nw__date">{lead.date}</span>
          </div>
        </a>
        <div className="nw__more">
          <h3>{m.hub.news.more}</h3>
          <ul>
            {rest.map((it) => (
              <li key={it.slug} className="nw__item">
                <span className="nw__ph" aria-hidden>
                  <Photo src={MEDIA_IMAGES.news[it.slug]} sizes="140px" />
                </span>
                <div>
                  <h4>
                    <a href={detail("news", it.slug)}>{it.title}</a>
                  </h4>
                  <p>{it.date}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ===========================================================================
   Overview 02 · Articles: a list of titles beside a sheet of paper. Point at
   a title and its page is laid over the last one, with the summary on it, so
   you can read what a study found before opening it. The sheet repeats what
   the list links to, so it is kept from screen readers; phones show the list.
   =========================================================================== */
/** `only` (slugs, in order), `head` and `ground` are for the same section on a doctor's page. */
export function Reader({ only, head, ground }: { only?: string[]; head?: Head; ground?: React.ReactNode } = {}) {
  const m = useMedia();
  const a = m.articles;
  const href = useMediaHref();
  const detail = useDetailHref();
  const [on, setOn] = useState(0);
  const items = only ? only.map((s) => a.items.find((it) => it.slug === s)!) : a.items.slice(0, 5);

  return (
    <section className="sec mhub-art" id="articles">
      {ground}
      <SecHead index={head?.index ?? "02"} label={head?.label ?? m.hub.articles.eyebrow} lines={head?.lines ?? m.hub.articles.lines}>
        <a className="tlink mall" href={href("articles")} data-reveal="">
          {m.hub.articles.all}
        </a>
      </SecHead>
      <div className="rd">
        <ol className="rd__list">
          {items.map((it, i) => (
            <li key={it.slug} data-reveal="start">
              <a
                className="rd__row"
                data-on={on === i}
                data-tone={FIELD_TONES[it.field]}
                href={detail("articles", it.slug)}
                onPointerEnter={() => setOn(i)}
                onFocus={() => setOn(i)}
              >
                <span className="rd__n" aria-hidden>
                  {pad(i + 1)}
                </span>
                <span className="rd__main">
                  <span className="acard__field">{a.fields[it.field]}</span>
                  <span className="rd__title">{it.title}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
        <div className="rd__desk" aria-hidden data-reveal="end">
          <span className="rd__sheet rd__sheet--2" />
          <span className="rd__sheet rd__sheet--1" />
          <div className="rd__stack">
            {items.map((it, i) => (
              <div key={it.slug} className="rd__paper" data-on={on === i} data-tone={FIELD_TONES[it.field]}>
                <div className="rd__top">
                  <LogoMark height={28} />
                  <span>{it.kind}</span>
                </div>
                <p className="rd__big">{it.title}</p>
                <p className="rd__label">{m.detail.summary}</p>
                <p className="rd__abs">{it.abstract}</p>
                <p className="rd__foot">
                  <span>
                    {a.by} {it.by}
                  </span>
                  <span>{it.date}</span>
                  <span className="acard__time">
                    <Icon name="clock" size={15} />
                    {m.common.minRead(it.minutes)}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ===========================================================================
   Overview 03 · Blogs and leaflets. Beside the blog, the leaflets are held
   out like a hand of cards: they fan open as the section arrives, and the one
   you choose comes to the front while the rest shuffle behind it. The covers
   are drawn from the brand's colours, bar, logo and line icons.
   =========================================================================== */
function Fan({ at, setAt }: { at: number; setAt: (i: number) => void }) {
  const m = useMedia();
  const l = m.leaflets;
  const { ready } = useSite();
  const root = useRef<HTMLDivElement>(null);
  const n = l.items.length;
  const half = Math.floor(n / 2);
  const cur = l.items[at];

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = root.current!;
        el.dataset.open = "false";
        ScrollTrigger.create({ trigger: el, start: "top 68%", onEnter: () => (el.dataset.open = "true"), onLeaveBack: () => (el.dataset.open = "false") });
        return () => (el.dataset.open = "true");
      });
    },
    { scope: root, dependencies: [ready] },
  );

  useLayoutEffect(() => {
    if (!motionOk() || !root.current?.dataset.seen) {
      if (root.current) root.current.dataset.seen = "1";
      return;
    }
    gsap.fromTo(root.current.querySelectorAll(".fan__info > *"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.06, overwrite: true });
  }, [at]);

  return (
    <div className="fan" ref={root} data-open="true">
      <div className="fan__stage" role="group" aria-label={l.hint}>
        {l.items.map((it, i) => {
          const k = ((((i - at + half) % n) + n) % n) - half; // its place in the hand: 0 is the front
          return (
            <button
              key={it.slug}
              type="button"
              className="leaf"
              data-cover={it.tone}
              aria-pressed={i === at}
              aria-label={it.title}
              onClick={() => setAt(i)}
              style={{ "--k": k, "--a": Math.abs(k), zIndex: n - Math.abs(k) } as React.CSSProperties}
            >
              <span className="leaf__top">
                <LogoMark height={22} />
              </span>
              <span className="leaf__body">
                <Icon name={it.icon as IconName} size={56} stroke={1} />
                <span className="leaf__title">
                  <span className="leaf__bar" />
                  <span>{it.title}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="fan__foot">
        <div className="fan__info" aria-live="polite">
          <h4 className="fan__title">{cur.title}</h4>
          <p className="fan__text">{cur.text}</p>
          <p className="fan__meta">
            <bdi>PDF</bdi> · <bdi>{l.pages(cur.pages)}</bdi> · <bdi>{cur.size}</bdi>
          </p>
        </div>
        <div className="fan__acts">
          <Cta href="#" size="sm" reveal="none" aria-label={`${l.download}: ${cur.title}`}>
            {l.download}
          </Cta>
          <span className="fan__arrows">
            <button type="button" className="srv__btn" aria-label={l.prev} onClick={() => setAt((at - 1 + n) % n)}>
              <Icon name="chevron-left" size={22} />
            </button>
            <button type="button" className="srv__btn" aria-label={l.next} onClick={() => setAt((at + 1) % n)}>
              <Icon name="chevron-right" size={22} />
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}

export function BlogsLeaflets({ leaf, setLeaf }: { leaf: number; setLeaf: (i: number) => void }) {
  const m = useMedia();
  const h = m.hub.blogs;
  const [first, ...rest] = m.blogs.items;
  return (
    <section className="sec mbl" id="leaflets">
      <SecHead index="03" label={h.eyebrow} lines={h.lines} />
      <div className="mbl__grid">
        <div className="mbl__blogs">
          <h3 className="mbl__label">{m.blogs.label}</h3>
          <div data-item="">
            <NewsCard item={first} kind="blogs" sizes="(max-width: 899px) 100vw, 48vw" />
          </div>
          <ul className="mbl__rows">
            {rest.map((b) => (
              <li key={b.slug} data-item="">
                <NewsCard item={b} kind="blogs" variant="row" sizes="(max-width: 899px) 34vw, 12vw" />
              </li>
            ))}
          </ul>
        </div>
        <div className="mbl__leaflets">
          <h3 className="mbl__label">{m.leaflets.label}</h3>
          <Fan at={leaf} setAt={setLeaf} />
        </div>
      </div>
    </section>
  );
}

/* ===========================================================================
   Overview 04 · Recent podcasts: a player and the episodes beside it, on ink.
   Choose an episode and the wave reshapes itself, bar by bar, into that
   episode's own, while its title rises in. The yellow rail marks it (L-071).
   =========================================================================== */
/** `only` (episode numbers, in order), `head` and `ground` are for the same section on a doctor's page. */
export function Player({ only, head, ground }: { only?: number[]; head?: Head; ground?: React.ReactNode } = {}) {
  const m = useMedia();
  const p = m.podcasts;
  const href = useMediaHref();
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const items = only ? only.map((n) => p.items.find((ep) => ep.n === n)!) : p.items.slice(0, 5);
  const [at, setAt] = useState(0);
  const cur = items[at];

  useLayoutEffect(() => {
    if (!seen.current) {
      seen.current = true;
      return;
    }
    if (!motionOk()) return;
    gsap.fromTo(root.current!.querySelectorAll(".pl__info > *"), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: "expo.out", stagger: 0.06, overwrite: true });
  }, [at]);

  return (
    <section className="sec mvid mpod" id="podcasts">
      {ground}
      <SecHead index={head?.index ?? "04"} label={head?.label ?? m.hub.podcasts.eyebrow} lines={head?.lines ?? m.hub.podcasts.lines}>
        <a className="tlink mall" href={href("podcasts")} data-reveal="">
          {m.hub.podcasts.all}
        </a>
      </SecHead>
      <div className="pl" ref={root}>
        <div className="pl__deck">
          <div className="pl__cover" data-reveal="start">
            <Cover name={p.show.name} light />
          </div>
          <div className="pl__side">
            <div className="pl__info" aria-live="polite">
              <p className="pl__ep">
                {p.ep} {cur.n} · {cur.date}
              </p>
              <h3 className="pl__title">{cur.title}</h3>
              <p className="pl__text">{cur.text}</p>
              <p className="ep__guest">
                <Icon name="mic" size={16} />
                {p.with} {cur.guest}
              </p>
            </div>
            <Wave seed={cur.n} n={64} className="pl__wave" />
            <div className="pl__acts">
              <Cta href="#" reveal="none" icon={<Icon name="headphones" size={18} />} aria-label={`${p.listenNow}: ${cur.title}`}>
                {p.listenNow}
              </Cta>
              <span className="pl__len">
                {cur.minutes} {m.common.min}
              </span>
            </div>
          </div>
        </div>
        <ol className="pl__list">
          {items.map((ep, i) => (
            <li key={ep.n} data-reveal="">
              <button type="button" className="pl__item" aria-pressed={i === at} onClick={() => setAt(i)}>
                <span className="pl__n">{pad(ep.n)}</span>
                <span className="pl__name">{ep.title}</span>
                <span className="pl__min">
                  {ep.minutes} {m.common.min}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ===========================================================================
   Overview 05 · Health topics: the subjects set large, running on like a
   line of text. Point at one and the others step back; choose it and the
   panel gathers what there is on it, whatever its kind.
   =========================================================================== */
const KIND_ICONS: Record<TopicRef["kind"], IconName> = { articles: "file-text", blogs: "message", news: "newspaper", podcasts: "mic", leaflets: "clipboard" };

export function Topics({ openLeaflet }: { openLeaflet: (i: number) => void }) {
  const m = useMedia();
  const t = m.topics;
  const href = useMediaHref();
  const detail = useDetailHref();
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const [at, setAt] = useState(0);
  const cur = t.items[at];

  const resolve = (r: TopicRef) => {
    if (r.kind === "podcasts") return { title: m.podcasts.items.find((e) => e.n === r.n)!.title, href: `${href("podcasts")}#ep-${r.n}` };
    if (r.kind === "leaflets") return { title: m.leaflets.items.find((l) => l.slug === r.slug)!.title, href: "#leaflets" };
    return { title: m[r.kind].items.find((x) => x.slug === r.slug)!.title, href: detail(r.kind, r.slug) };
  };

  useLayoutEffect(() => {
    if (!seen.current) {
      seen.current = true;
      return;
    }
    if (!motionOk()) return;
    const q = gsap.utils.selector(root);
    gsap.fromTo(q(".tp__icon"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "expo.inOut", overwrite: true });
    const lines = q<SVGGeometryElement>(".tp__icon svg :is(path, rect, circle, ellipse)");
    const len = (_: number, el: SVGGeometryElement) => Math.max(el.getTotalLength(), 0.01);
    gsap.fromTo(lines, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, delay: 0.25, ease: "power2.inOut", stagger: 0.08, overwrite: true });
    gsap.fromTo(
      q(".tp__name, .tp__text, .tp__refs > li"),
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.8, delay: 0.1, ease: "expo.out", stagger: 0.06, overwrite: true },
    );
  }, [at]);

  return (
    <section className="sec mtp" id="topics">
      <SecHead index="05" label={m.hub.topics.eyebrow} lines={m.hub.topics.lines} lead={t.hint} />
      <div className="tp" ref={root}>
        <ul className="tp__list">
          {t.items.map((it, i) => (
            <li key={it.slug} data-reveal="">
              <button type="button" className="tp__btn" aria-pressed={i === at} onClick={() => setAt(i)}>
                {it.name}
                <span className="tp__count">{it.refs.length}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="tp__panel" aria-live="polite">
          <span className="tp__icon" aria-hidden key={cur.slug}>
            <Icon name={cur.icon as IconName} size={40} />
          </span>
          <h3 className="tp__name">{cur.name}</h3>
          <p className="tp__text">{cur.text}</p>
          <ul className="tp__refs">
            {cur.refs.map((r) => {
              const x = resolve(r);
              return (
                <li key={r.kind + x.title}>
                  <a
                    className="tp__ref"
                    href={x.href}
                    onClick={(e) => {
                      if (r.kind !== "leaflets") return;
                      e.preventDefault();
                      openLeaflet(m.leaflets.items.findIndex((l) => l.slug === r.slug));
                    }}
                  >
                    <Icon name={KIND_ICONS[r.kind]} size={22} />
                    <span>
                      <span className="tp__kind">{t.kinds[r.kind]}</span>
                      {x.title}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
