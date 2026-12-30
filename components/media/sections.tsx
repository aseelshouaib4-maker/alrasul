"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { TopicRef } from "@/lib/media";
import { BLOG_FOCUS, MEDIA_IMAGES, TOPIC_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Cta, LogoMark, Photo } from "../ui";
import { Icon, type IconName } from "../icons";
import { SecHead } from "../about/parts";
import { Cover, FIELD_TONES, Wave, motionOk, pad, useDetailHref, useMedia, useMediaHref } from "./parts";
import { startAt } from "../frames";

const replay = "play none none reverse";
type Head = { index: string; label: string; lines: string[] };

const STORY_S = 5;

/**
 * Turns to the next story five seconds after each one appears, whatever the
 * mouse is doing. It waits only while the stories are off screen or their tab
 * is hidden, and while the keyboard's focus is on one, so Enter opens the story
 * that was read out.
 */
function useTurns(el: React.RefObject<HTMLElement | null>, at: number, next: () => void) {
  const { ready } = useSite();
  const timer = useRef<gsap.core.Tween | null>(null);
  const hold = useRef({ away: true, hidden: false, focus: false });
  const turn = useRef(next);
  useEffect(() => {
    turn.current = next;
  });

  useEffect(() => {
    const box = el.current!;
    const wait = (why: keyof typeof hold.current, on: boolean) => {
      hold.current[why] = on;
      timer.current?.paused(Object.values(hold.current).some(Boolean));
    };
    const seen = new IntersectionObserver(([e]) => wait("away", !e.isIntersecting), { threshold: 0.25 });
    seen.observe(box);
    const tab = () => wait("hidden", document.hidden);
    const focus = (e: FocusEvent) => wait("focus", (e.target as Element).matches(":focus-visible"));
    const blur = () => wait("focus", false);
    document.addEventListener("visibilitychange", tab);
    box.addEventListener("focusin", focus);
    box.addEventListener("focusout", blur);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", tab);
      box.removeEventListener("focusin", focus);
      box.removeEventListener("focusout", blur);
    };
  }, [el]);

  useEffect(() => {
    if (!ready) return;
    timer.current = gsap.delayedCall(STORY_S, () => turn.current());
    timer.current.paused(Object.values(hold.current).some(Boolean));
    return () => void timer.current?.kill();
  }, [at, ready]);
}

/** The next story's photo slides in over the last one, from `side` (1 right, -1 left). */
function slidePhoto(root: HTMLElement, sel: string, was: number, at: number, side: number) {
  const shots = gsap.utils.toArray<HTMLElement>(sel, root);
  gsap.set(shots, { zIndex: (i: number) => (i === at ? 2 : i === was ? 1 : 0) });
  if (!motionOk()) return;
  gsap.fromTo(
    shots[at],
    { clipPath: side < 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" },
    { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", overwrite: true },
  );
  gsap.fromTo(shots[at].querySelector(".photo"), { xPercent: 24 * side }, { xPercent: 0, duration: 1.3, ease: "expo.inOut", overwrite: true });
  gsap.fromTo(shots[was].querySelector(".photo"), { xPercent: 0 }, { xPercent: -14 * side, duration: 1.1, ease: "expo.inOut", overwrite: true, clearProps: "transform" });
}

/* ===========================================================================
   Overview 01 · News: the newest story on one large photo, its headline on a
   frosted band across the foot, and the four after it in a list beside it. Every
   five seconds the first of the list moves onto the large photo, sliding in
   from the list's side, and the one it replaces joins the list's end.
   =========================================================================== */
export function NewsPanels() {
  const m = useMedia();
  const n = m.news;
  const href = useMediaHref();
  const detail = useDetailHref();
  const { ready, rtl } = useSite();
  const root = useRef<HTMLElement>(null);
  const items = n.items.slice(0, 5);
  const [at, setAt] = useState(0);
  const shown = useRef(0);
  const bandH = useRef(0);
  const flip = useRef<Flip.FlipState | null>(null);
  const lead = items[at];
  // the list in reading order; the story on the large photo waits at its end, unseen
  const queue = items.map((_, i) => items[(at + 1 + i) % items.length]);

  useTurns(root, at, () => {
    bandH.current = root.current!.querySelector<HTMLElement>(".nw__band")!.offsetHeight;
    if (motionOk()) flip.current = Flip.getState(root.current!.querySelectorAll(".nw__item"));
    setAt((at + 1) % items.length);
  });

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: ".nw", start: "top 80%", toggleActions: replay }, defaults: { ease: "expo.out" } })
          .from(".nw__lead", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" }, 0)
          .from(".nw__shots", { scale: 1.2, duration: 1.8 }, 0.2)
          .from(".nw__band", { yPercent: 100, duration: 1.1 }, 0.75)
          .from(".nw__more > h3, .nw__more > ul", { y: 36, opacity: 0, duration: 1, stagger: 0.12 }, 0.45);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  useLayoutEffect(() => {
    if (shown.current === at) return;
    const q = gsap.utils.selector(root);
    const side = rtl ? -1 : 1; // the list's side
    slidePhoto(root.current!, ".nw__shot", shown.current, at, side);
    shown.current = at;
    if (!motionOk()) return;
    gsap.fromTo(q(".nw__band > *"), { x: 56 * side, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, delay: 0.45, ease: "expo.out", stagger: 0.07, overwrite: true });
    const band = q<HTMLElement>(".nw__band")[0];
    gsap.fromTo(band, { height: bandH.current }, { height: band.offsetHeight, duration: 0.8, ease: "expo.inOut", clearProps: "height" });
    if (flip.current)
      Flip.from(flip.current, {
        targets: q(".nw__item"),
        duration: 0.9,
        ease: "expo.inOut",
        simple: true,
        onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.35, ease: "expo.out" }),
      });
    flip.current = null;
  }, [at, rtl]);

  return (
    <section className="sec mhub-news" id="news" ref={root}>
      <SecHead index="01" label={m.hub.news.eyebrow} lines={m.hub.news.lines}>
        <a className="tlink mall" href={href("news")} data-reveal="">
          {m.hub.news.all}
        </a>
      </SecHead>
      <div className="nw">
        <div className="nw__lead">
          <div className="nw__shots" aria-hidden>
            {items.map((it, i) => (
              <div key={it.slug} className="nw__shot" style={{ zIndex: i === 0 ? 1 : 0 }}>
                <Photo src={MEDIA_IMAGES.news[it.slug]} sizes="(max-width: 899px) 100vw, 62vw" />
              </div>
            ))}
          </div>
          <div className="nw__band">
            <span className="nw__cat">{n.cats[lead.cat]}</span>
            <h3 className="nw__title" id="nw-title">
              {lead.title}
            </h3>
            <span className="nw__date">{lead.date}</span>
          </div>
          {/* Over the whole frame, and apart from the words: they move, and would take the link's area with them. */}
          <a className="nw__link" href={detail("news", lead.slug)} aria-labelledby="nw-title" />
        </div>
        <div className="nw__more">
          <h3>{m.hub.news.more}</h3>
          <ul>
            {queue.map((it) => (
              <li key={it.slug} className="nw__item" hidden={it === lead}>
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
   The News page's opening story: the four newest take turns, five seconds
   each. The next photo slides in over the last and the words follow it.
   =========================================================================== */
export function LeadStories() {
  const n = useMedia().news;
  const detail = useDetailHref();
  const { rtl } = useSite();
  const root = useRef<HTMLElement>(null);
  const items = n.items.slice(0, 4);
  const [at, setAt] = useState(0);
  const shown = useRef(0);
  const cur = items[at];
  useTurns(root, at, () => setAt((at + 1) % items.length));

  useLayoutEffect(() => {
    if (shown.current === at) return;
    slidePhoto(root.current!, ".lead__shot", shown.current, at, rtl ? -1 : 1);
    if (motionOk())
      gsap.fromTo(
        root.current!.querySelectorAll(".ncard__body > :not(.ncard__label)"),
        { x: rtl ? -56 : 56, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.9, delay: 0.4, ease: "expo.out", stagger: 0.07, overwrite: true },
      );
    shown.current = at;
  }, [at, rtl]);

  return (
    <article className="ncard ncard--feature lead" ref={root}>
      <div className="ncard__ph" aria-hidden>
        {items.map((it, i) => (
          <div key={it.slug} className="lead__shot" style={{ zIndex: i === 0 ? 1 : 0 }}>
            <Photo src={MEDIA_IMAGES.news[it.slug]} sizes="(max-width: 899px) 100vw, 58vw" />
          </div>
        ))}
      </div>
      <div className="ncard__body">
        <p className="ncard__label">
          <span className="ncard__bar" aria-hidden />
          {n.featured}
        </p>
        <p className="ncard__date">
          <Icon name="calendar" size={16} />
          {cur.date}
        </p>
        <h2 className="ncard__title" id="lead-title">
          {cur.title}
        </h2>
        <p className="ncard__text">{cur.text}</p>
      </div>
      <a className="nw__link" href={detail("news", cur.slug)} aria-labelledby="lead-title" />
    </article>
  );
}

/* ===========================================================================
   Overview 03 · Articles: three picture cards. Each photo has its corner cut
   away for a square arrow; point at a card and the arrow turns from turquoise
   to light blue while a new one runs in behind it.
   =========================================================================== */
/** Small cards close together, the title to their left (client, 2026-12-26). `false`: the large cards under the title. */
const ARTICLES_SMALL: boolean = true;

/** `only` and `head`: on a doctor's page, the articles on their subject under that page's own title. */
export function ArticleCards({ only, head }: { only?: string[]; head?: Head } = {}) {
  const m = useMedia();
  const a = m.articles;
  const href = useMediaHref();
  const detail = useDetailHref();
  const { ready } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".ap", root.current).forEach((el, i) => {
          const q = gsap.utils.selector(el);
          gsap
            .timeline({
              scrollTrigger: { trigger: el, start: startAt(82), toggleActions: replay },
              delay: matchMedia("(min-width: 900px)").matches ? i * 0.14 : 0,
              defaults: { ease: "expo.out" },
            })
            .from(q(".ap__ph > .photo"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" }, 0)
            .from(q(".ap__cut"), { scale: 0, duration: 0.8, ease: "back.out(1.6)" }, 0.8)
            .from(q(".ap__title, .ap__text"), { y: 26, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.65);
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec mhub-art" id="articles" ref={root}>
      <div className={ARTICLES_SMALL ? "aps-in aps-in--small" : "aps-in"}>
        <SecHead index={head?.index ?? "03"} label={head?.label ?? m.hub.articles.eyebrow} lines={head?.lines ?? m.hub.articles.lines} />
        <ul className="aps">
          {(only ? only.map((s) => a.items.find((it) => it.slug === s)!) : a.items.slice(0, 3)).map((it) => (
            <li key={it.slug}>
              <article className="ap">
                <div className="ap__ph" aria-hidden>
                  <Photo src={MEDIA_IMAGES.articles[it.slug]} sizes="(max-width: 899px) 100vw, 31vw" />
                  <span className="ap__cut">
                    <span className="ap__go">
                      <Arrow />
                      <Arrow />
                    </span>
                  </span>
                </div>
                <h3 className="ap__title" id={`ap-${it.slug}`}>
                  {it.title.split(": ")[0]}
                </h3>
                <p className="ap__text">{it.line}</p>
                <a className="ap__link" href={detail("articles", it.slug)} aria-labelledby={`ap-${it.slug}`} />
              </article>
            </li>
          ))}
        </ul>
        <div className="aps__all">
          <Cta href={href("articles")}>{m.hub.articles.all}</Cta>
        </div>
      </div>
    </section>
  );
}

/** The site's arrow (as on the departments' cards). */
const Arrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <path d="M3 12h18M14 5l7 7-7 7" />
  </svg>
);

/* ===========================================================================
   Articles on a doctor's page: a list of titles beside a sheet of paper. Point at
   a title and its page is laid over the last one, with the summary on it, so
   you can read what a study found before opening it. The sheet repeats what
   the list links to, so it is kept from screen readers; phones show the list.
   =========================================================================== */
export function Reader({ only, head, ground }: { only: string[]; head: Head; ground?: React.ReactNode }) {
  const m = useMedia();
  const a = m.articles;
  const href = useMediaHref();
  const detail = useDetailHref();
  const [on, setOn] = useState(0);
  const items = only.map((s) => a.items.find((it) => it.slug === s)!);

  return (
    <section className="sec mhub-art" id="articles">
      {ground}
      <SecHead index={head.index} label={head.label} lines={head.lines}>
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
   Overview 04 · The blog, as four panels side by side (client, 2026-12-26):
   one is open, its photo filling the panel under a black veil with the words
   on it; the others are narrow and white. Point at a panel and it opens; leave,
   and the first opens again. All of a panel is the link; a finger's first tap
   opens a narrow one, the second goes to the post. On a phone all four stand
   open, one under the other.
   =========================================================================== */
/** Which design the section wears. The two before it are kept: "block", one block with a wide photo; "row", four separate cards. */
const ADVICE: "panels" | "block" | "row" = "panels" as "panels" | "block" | "row";

export function Advice() {
  return ADVICE === "panels" ? <AdvicePanels /> : ADVICE === "block" ? <AdviceBlock /> : <AdviceRow />;
}

function AdvicePanels() {
  const m = useMedia();
  const h = m.hub.blogs;
  const detail = useDetailHref();
  const { ready } = useSite();
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const byTouch = useRef(false);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".pn", {
          clipPath: "inset(100% 0% 0% 0%)",
          duration: 1.1,
          ease: "expo.inOut",
          stagger: 0.1,
          scrollTrigger: { trigger: ".pns", start: "top 78%", toggleActions: replay },
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec mhub-adv" id="leaflets" ref={root}>
      <SecHead index="04" label={h.eyebrow} lines={h.lines} />
      <div className="pns__room">
        <ul className="pns" onPointerLeave={(e) => e.pointerType === "mouse" && setOn(0)}>
          {m.blogs.items.slice(0, 4).map((b, i) => (
            <li className="pn" key={b.slug} data-on={i === on}>
              <a
                href={detail("blogs", b.slug)}
                aria-label={b.title}
                aria-describedby={`pn-${i}`}
                onPointerDown={(e) => (byTouch.current = e.pointerType !== "mouse")}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
                onFocus={(e) => e.target.matches(":focus-visible") && setOn(i)}
                onClick={(e) => {
                  if (!byTouch.current || i === on || !matchMedia("(min-width: 900px)").matches) return;
                  e.preventDefault();
                  setOn(i);
                }}
              >
                <span className="pn__ph" aria-hidden data-high={b.slug === "first-time-visitor" ? "" : undefined} style={{ "--at": BLOG_FOCUS[b.slug] } as React.CSSProperties}>
                  <Photo src={MEDIA_IMAGES.blogs[b.slug]} sizes="(max-width: 899px) 100vw, 48vw" />
                </span>
                <span className="pn__top" aria-hidden>
                  <span className="pn__n">{pad(i + 1)}</span>
                  <Icon name="arrow-right" size={28} stroke={1.5} />
                </span>
                <span className="pn__name" aria-hidden>
                  {b.title}
                </span>
                <span className="pn__txt">
                  <span className="pn__title">{b.title}</span>
                  <span className="pn__line" id={`pn-${i}`}>
                    {b.text}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ===========================================================================
   The design before · The blog, as one block (client, 2026-12-26): the first post
   beside a wide photo, the other three under it. Point at a post and its photo
   takes the place of the one showing, and the light turquoise moves to it;
   leave, and the first post's come back. All of a card is the link. On a phone,
   where nothing can be pointed at, each post carries its own photo.
   =========================================================================== */
function AdviceBlock() {
  const m = useMedia();
  const h = m.hub.blogs;
  const detail = useDetailHref();
  const { ready } = useSite();
  const root = useRef<HTMLElement>(null);
  const items = m.blogs.items.slice(0, 4);
  const [on, setOn] = useState(0);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: ".tips", start: "top 78%", toggleActions: replay } })
          .from(".tips__words", { clipPath: "inset(0% 0% 100% 0%)", duration: 1, ease: "expo.inOut" })
          .from(".tips__photos", { clipPath: "inset(0% 0% 100% 0%)", duration: 1.1, ease: "expo.inOut" }, 0.12)
          .from(".tips > li:not(:first-child)", { y: 60, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1 }, 0.65);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  const photo = (slug: string, sizes: string) => <Photo src={MEDIA_IMAGES.blogs[slug]} sizes={sizes} />;

  return (
    <section className="sec mhub-adv" id="leaflets" ref={root}>
      <SecHead index="04" label={h.eyebrow} lines={h.lines} />
      <ul className="tips" onPointerLeave={() => setOn(0)}>
        {items.map((b, i) => (
          <li key={b.slug}>
            <a
              className={`tips__card ${i === 0 ? "tips__card--first" : ""}`}
              href={detail("blogs", b.slug)}
              data-on={i === on}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
              onFocus={(e) => e.target.matches(":focus-visible") && setOn(i)}
              onBlur={() => setOn(0)}
            >
              <span className="tips__words">
                <span className="tips__n" aria-hidden>
                  {pad(i + 1)}
                </span>
                <Icon name="arrow-right" size={28} stroke={1.5} />
                <span className="tips__txt">
                  <span className="tips__title">{b.title}</span>
                  {i === 0 && <span className="tips__line">{b.text}</span>}
                </span>
              </span>
              {i === 0 ? (
                <span className="tips__photos" aria-hidden>
                  {items.map((x, k) => (
                    <span key={x.slug} className="tips__ph" data-on={k === on} style={{ "--at": BLOG_FOCUS[x.slug] } as React.CSSProperties}>
                      {photo(x.slug, "(max-width: 899px) 100vw, 62vw")}
                    </span>
                  ))}
                </span>
              ) : (
                <span className="tips__own" aria-hidden style={{ "--at": BLOG_FOCUS[b.slug] } as React.CSSProperties}>
                  {photo(b.slug, "30vw")}
                </span>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ===========================================================================
   The first design · The blog: four numbered cards in a row, one open and the
   others narrow, as in the client's reference. The open one stands taller,
   with its photo, a large title and one line about it. Point at a card and it
   opens; choose it and the post opens. A finger's first tap opens a narrow
   card, the second goes to the post. On a phone all four stand open.
   =========================================================================== */
const ADVICE_ICONS: IconName[] = ["message", "hand", "clock", "map-pin"];

function AdviceRow() {
  const m = useMedia();
  const h = m.hub.blogs;
  const detail = useDetailHref();
  const { ready } = useSite();
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(1);
  const byTouch = useRef(false);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".adv > li", {
          y: 90,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: ".adv", start: "top 80%", toggleActions: replay },
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec mhub-adv" id="leaflets" ref={root}>
      <SecHead index="04" label={h.eyebrow} lines={h.lines} />
      <div className="adv__room">
        <ul className="adv">
          {m.blogs.items.map((b, i) => (
            <li key={b.slug} data-on={i === on}>
              <a
                className="adv__card"
                href={detail("blogs", b.slug)}
                aria-label={b.title}
                aria-describedby={`adv-${i}`}
                onPointerDown={(e) => (byTouch.current = e.pointerType !== "mouse")}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
                onFocus={(e) => e.target.matches(":focus-visible") && setOn(i)}
                onClick={(e) => {
                  if (!byTouch.current || i === on || !matchMedia("(min-width: 900px)").matches) return;
                  e.preventDefault();
                  setOn(i);
                }}
              >
                <span className="adv__shut" aria-hidden>
                  <span className="adv__n">{pad(i + 1)}.</span>
                  <Icon name={ADVICE_ICONS[i]} size={26} stroke={1.5} />
                  <span className="adv__name">{b.title}</span>
                </span>
                <span className="adv__open">
                  <span className="adv__ph" aria-hidden style={{ "--at": BLOG_FOCUS[b.slug] } as React.CSSProperties}>
                    <Photo src={MEDIA_IMAGES.blogs[b.slug]} sizes="(max-width: 899px) 100vw, 36vw" />
                  </span>
                  <Icon name={ADVICE_ICONS[i]} size={28} stroke={1.5} />
                  <span className="adv__title">{b.title}</span>
                  <span className="adv__text" id={`adv-${i}`}>
                    {b.text}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ===========================================================================
   Overview 05 · Recent podcasts: a player and the episodes beside it, on ink.
   Choose an episode and the wave reshapes itself, bar by bar, into that
   episode's own, while its title rises in. The green rail marks it (L-071).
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
      <SecHead index={head?.index ?? "05"} label={head?.label ?? m.hub.podcasts.eyebrow} lines={head?.lines ?? m.hub.podcasts.lines}>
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
   Overview 06 · Health topics: the subjects set large, running on like a
   line of text. Point at one and the others step back; choose it and the
   panel gathers what there is on it, whatever its kind.
   =========================================================================== */
const KIND_ICONS: Record<OpenRef["kind"], IconName> = { articles: "file-text", blogs: "message", news: "newspaper", podcasts: "mic" };
type OpenRef = Exclude<TopicRef, { kind: "leaflets" }>;
/** The topic's card opens with its photo, the name on it (client, 2026-12-26). `false`: the plain card with an icon. */
const TOPIC_PHOTO: boolean = true;

export function Topics() {
  const m = useMedia();
  const t = m.topics;
  // The leaflets wait for their files; until then a topic lists only what opens.
  const topics = t.items.map((it) => ({ ...it, refs: it.refs.filter((r): r is OpenRef => r.kind !== "leaflets") }));
  const href = useMediaHref();
  const detail = useDetailHref();
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef(false);
  const [at, setAt] = useState(0);
  const cur = topics[at];
  // The photo that was showing stays under the new one while it comes in.
  const [under, setUnder] = useState<number | null>(null);
  const choose = (i: number) => {
    if (i === at) return;
    setUnder(at);
    setAt(i);
  };
  const preload = (i: number) => {
    if (TOPIC_PHOTO) new Image().src = TOPIC_IMAGES[topics[i].slug].src;
  };

  const resolve = (r: OpenRef) => {
    if (r.kind === "podcasts") return { title: m.podcasts.items.find((e) => e.n === r.n)!.title, href: `${href("podcasts")}#ep-${r.n}` };
    return { title: m[r.kind].items.find((x) => x.slug === r.slug)!.title, href: detail(r.kind, r.slug) };
  };

  useLayoutEffect(() => {
    if (!seen.current) {
      seen.current = true;
      return;
    }
    if (!motionOk()) return;
    const q = gsap.utils.selector(root);
    if (TOPIC_PHOTO) {
      gsap.fromTo(q(".tp__ph:last-of-type"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.inOut" });
      gsap.fromTo(q(".tp__ph:last-of-type .photo"), { scale: 1.12 }, { scale: 1, duration: 1.4, ease: "expo.out" });
      gsap.fromTo(
        q(".tp__name, .tp__text, .tp__refs > li"),
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, delay: 0.3, ease: "expo.out", stagger: 0.06, overwrite: true },
      );
      return;
    }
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
      <SecHead index="06" label={m.hub.topics.eyebrow} lines={m.hub.topics.lines} lead={t.hint} />
      <div className={TOPIC_PHOTO ? "tp tp--photo" : "tp"} ref={root}>
        <ul className="tp__list">
          {topics.map((it, i) => (
            <li key={it.slug} data-reveal="">
              <button type="button" className="tp__btn" aria-pressed={i === at} onClick={() => choose(i)} onPointerEnter={() => preload(i)} onFocus={() => preload(i)}>
                {it.name}
                <span className="tp__count">{it.refs.length}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="tp__panel" aria-live="polite">
          {TOPIC_PHOTO ? (
            <div className="tp__top">
              {[under, at].map((i) => {
                if (i === null) return null;
                const pic = TOPIC_IMAGES[topics[i].slug];
                return (
                  <div className="tp__ph" key={topics[i].slug} style={{ "--at": pic.at } as React.CSSProperties} aria-hidden>
                    <Photo src={pic.src} sizes="(max-width: 899px) 100vw, 40vw" />
                  </div>
                );
              })}
              <h3 className="tp__name">{cur.name}</h3>
              <p className="tp__text">{cur.text}</p>
            </div>
          ) : (
            <>
              <span className="tp__icon" aria-hidden key={cur.slug}>
                <Icon name={cur.icon as IconName} size={40} />
              </span>
              <h3 className="tp__name">{cur.name}</h3>
              <p className="tp__text">{cur.text}</p>
            </>
          )}
          <ul className="tp__refs">
            {cur.refs.map((r) => {
              const x = resolve(r);
              return (
                <li key={r.kind + x.title}>
                  <a className="tp__ref" href={x.href}>
                    <Icon name={KIND_ICONS[r.kind]} size={22} />
                    <span>
                      <span className="tp__kind">{t.kinds[r.kind]}</span>
                      {TOPIC_PHOTO ? x.title.split(": ")[0] : x.title}
                    </span>
                    {TOPIC_PHOTO && <Icon name="arrow-right" size={22} />}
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
