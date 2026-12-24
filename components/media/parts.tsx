"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { mediaDictionaries, type DetailKind, type Episode, type Field, type MediaPage, type Series, type Video } from "@/lib/media";
import { MEDIA_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta, LogoMark, Photo } from "../ui";
import { Icon, type IconName } from "../icons";
import { Title } from "../about/parts";

if (typeof window !== "undefined") gsap.registerPlugin(Flip);

export type MediaTab = "overview" | MediaPage;

/** The Media copy in the page's language. */
export function useMedia() {
  const { locale } = useSite();
  return mediaDictionaries[locale];
}

/** Where each Media page lives. */
export function useMediaHref() {
  const { locale } = useSite();
  return (tab: MediaTab) => (tab === "overview" ? `/${locale}/media` : `/${locale}/media/${tab}`);
}

/** A story's, an article's or a blog post's own page. */
export function useDetailHref() {
  const { locale } = useSite();
  return (kind: DetailKind, slug: string) => `/${locale}/media/${kind}/${slug}`;
}

/** The departments' colour for each field of research: red for the Heart Center only (L-069). */
export const FIELD_TONES: Record<Field, string> = {
  heart: "red",
  emergency: "turquoise",
  children: "green",
  diagnostics: "turquoise-deep",
  medicine: "turquoise",
  surgery: "turquoise",
};

export const pad = (n: number) => String(n).padStart(2, "0");
export const motionOk = () => typeof window !== "undefined" && matchMedia(MOTION_OK).matches;

/* ---------------------------------------------------------------------------
   Reveals for lists that change (filters, Load more). Each item rises into
   place as it comes into view and goes back out when the page scrolls back
   above it (L-067), its photo settling as it arrives. When the list changes,
   the items already on screen stay put (Flip moves them) and only those still
   below the screen wait to rise. Opacity, not visibility, so links can always
   take the focus.
   ------------------------------------------------------------------------- */
export function useListReveal(scope: React.RefObject<HTMLElement | null>, selector: string, key: unknown) {
  const { ready } = useSite();
  const first = useRef(true);
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const els = gsap.utils.toArray<HTMLElement>(selector, scope.current);
        const waiting = first.current ? els : els.filter((el) => el.getBoundingClientRect().top > innerHeight * 0.9);
        first.current = false;
        gsap.set(waiting, { opacity: 0, y: 56 });
        const batch = ScrollTrigger.batch(els, {
          start: "top 90%",
          onEnter: (b) => {
            const hidden = b.filter((el) => Number(gsap.getProperty(el, "opacity")) < 1);
            gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true });
            const photos = hidden.map((el) => el.querySelector(".photo__in")).filter(Boolean);
            if (photos.length) gsap.fromTo(photos, { scale: 1.2 }, { scale: 1, duration: 1.6, ease: "expo.out", stagger: 0.08 });
            // A podcast's wave rises bar by bar.
            hidden.forEach((el) => {
              const wave = el.querySelectorAll(".wave__base > span");
              if (wave.length) gsap.fromTo(wave, { scaleY: 0 }, { scaleY: 1, duration: 0.8, ease: "expo.out", stagger: { amount: 0.7 }, delay: 0.2 });
            });
          },
          onLeaveBack: (b) => gsap.to(b, { opacity: 0, y: 56, duration: 0.5, ease: "power2.in", overwrite: true }),
        });
        return () => batch.forEach((t) => t.kill());
      });
    },
    { scope, dependencies: [ready, key], revertOnUpdate: true },
  );
}

/**
 * Changes a list with a transition: the items that are leaving fade out, the
 * rest slide to their new places (GSAP Flip) and the new ones rise in. Call
 * `change(update, leaving)`; without motion it just updates.
 */
export function useFlipList<T>(list: React.RefObject<HTMLElement | null>, deps: T) {
  const state = useRef<Flip.FlipState | null>(null);
  const busy = useRef(false);

  useLayoutEffect(() => {
    const st = state.current;
    const el = list.current;
    if (!st || !el) return;
    state.current = null;
    Flip.from(st, {
      targets: el.children,
      duration: 0.8,
      ease: "expo.inOut",
      simple: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.25, ease: "expo.out", stagger: 0.06 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deps]);

  return (update: () => void, leaving: Element[] = []) => {
    const el = list.current;
    if (!el || !motionOk()) return update();
    if (busy.current) return;
    const go = () => {
      busy.current = false;
      state.current = Flip.getState(el.children);
      update();
    };
    if (!leaving.length) return go();
    busy.current = true;
    gsap.to(leaving, { opacity: 0, y: -16, duration: 0.28, ease: "power2.in", onComplete: go });
  };
}

/* ---------------------------------------------------------------------------
   Filter: a row of square choices (L-060) with one turquoise block behind the
   chosen one; choose another and the block slides over to it.
   ------------------------------------------------------------------------- */
export function Filter<K extends string>({
  label,
  options,
  value,
  onChange,
  tone = "light",
}: {
  label: string;
  options: { key: K; label: string; n?: number }[];
  value: K;
  onChange: (k: K) => void;
  tone?: "light" | "dark";
}) {
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  useEffect(() => {
    const place = () => {
      const on = root.current?.querySelector<HTMLElement>("[aria-pressed='true']");
      if (!on || !mark.current) return;
      // Measured from the edge the row starts at, so in Arabic a scrollbar coming or going does not shift it.
      const box = root.current!;
      const x = getComputedStyle(box).direction === "rtl" ? on.offsetLeft + on.offsetWidth - box.clientWidth : on.offsetLeft;
      const to = { x, y: on.offsetTop, width: on.offsetWidth, height: on.offsetHeight };
      if (!placed.current || !motionOk()) gsap.set(mark.current, to);
      else gsap.to(mark.current, { ...to, duration: 0.6, ease: "expo.out", overwrite: true });
      placed.current = true;
      root.current?.classList.add("is-set"); // until now the chosen chip shows its own fill
    };
    place();
    const ro = new ResizeObserver(() => {
      placed.current = false;
      place();
    });
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, [value]);

  return (
    <div className={`mfilter mfilter--${tone}`} role="group" aria-label={label} ref={root}>
      <span className="mfilter__mark" ref={mark} aria-hidden />
      {options.map((o) => (
        <button key={o.key} type="button" className="mfilter__chip" aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
          {o.label}
          {o.n !== undefined && <span className="mfilter__n">{o.n}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------------------
   News or blog card: the photo, then the date and the headline under it (never over
   it, and no category tag: L-068). The headline is the link and the whole
   card answers it; on hover the photo comes closer.
   ------------------------------------------------------------------------- */
export function NewsCard({
  item,
  kind = "news",
  variant = "grid",
  label,
  sizes,
}: {
  item: { slug: string; date: string; title: string; text: string };
  kind?: "news" | "blogs";
  variant?: "grid" | "row" | "feature";
  /** a line above the date, as "Featured story" */
  label?: string;
  sizes?: string;
}) {
  const detail = useDetailHref();
  return (
    <article className={`ncard ncard--${variant}`}>
      <div className="ncard__ph">
        <Photo src={MEDIA_IMAGES[kind][item.slug]} sizes={sizes ?? "(max-width: 899px) 100vw, 30vw"} />
      </div>
      <div className="ncard__body">
        {label && (
          <p className="ncard__label">
            <span className="ncard__bar" aria-hidden />
            {label}
          </p>
        )}
        <p className="ncard__date">
          <Icon name="calendar" size={16} />
          {item.date}
        </p>
        <h3 className="ncard__title">
          <a href={detail(kind, item.slug)} className="ncard__link">
            {item.title}
          </a>
        </h3>
        {variant !== "row" && <p className="ncard__text">{item.text}</p>}
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------------------
   A sound wave drawn in the brand's square bars. Its shape comes from the
   episode number, so every episode has its own. Two layers: grey bars, and
   turquoise ones over them that fill from the start on hover, as if playing.
   ------------------------------------------------------------------------- */
function bars(seed: number, n: number) {
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: n }, (_, i) => {
    const swell = 0.55 + 0.45 * Math.sin((i / n) * Math.PI * (2 + (seed % 3)));
    return Math.round(18 + 82 * Math.abs(swell) * (0.45 + 0.55 * rnd()));
  });
}

export function Wave({ seed, n = 56, className }: { seed: number; n?: number; className?: string }) {
  const hs = bars(seed, n);
  const row = (cls: string) => (
    <span className={cls}>
      {hs.map((h, i) => (
        <span key={i} style={{ height: `${h}%`, "--i": i } as React.CSSProperties} />
      ))}
    </span>
  );
  return (
    <span className={`wave ${className ?? ""}`} aria-hidden>
      {row("wave__base")}
      {row("wave__fill")}
    </span>
  );
}

/* ---------------------------------------------------------------------------
   The podcast's cover, drawn from the brand's own elements on ink (or on
   white, where the section itself is ink): the logo, the name beside the brand
   bar, a wave, and the thin green frame offset behind it as on the homepage's
   Featured services (L-065).
   ------------------------------------------------------------------------- */
export function Cover({ name, light = false }: { name: string; light?: boolean }) {
  return (
    <div className={`pcover ${light ? "pcover--light" : ""}`} aria-hidden>
      <span className="pcover__frame" />
      <div className="pcover__art">
        <LogoMark height={40} className="pcover__logo" />
        <p className="pcover__name">
          <span className="pcover__bar" />
          <span>{name}</span>
        </p>
        <Wave seed={3} n={30} className="pcover__wave" />
        <Icon name="mic" size={32} className="pcover__mic" />
      </div>
    </div>
  );
}

/** An episode in a list: its number, title, guest, date and length, and its wave. The title is the link. */
export function EpisodeRow({ ep }: { ep: Episode }) {
  const m = useMedia();
  const p = m.podcasts;
  return (
    <article className="ep">
      <p className="ep__n" aria-hidden>
        <span>{p.ep}</span>
        {pad(ep.n)}
      </p>
      <div className="ep__main">
        <p className="ep__meta">
          <span className="sr-only">
            {p.ep} {ep.n} ·{" "}
          </span>
          <span>{ep.date}</span>
          <span className="ep__len">
            <Icon name="clock" size={15} />
            {ep.minutes} {m.common.min}
          </span>
        </p>
        <h3 className="ep__title">
          <a href="#" className="ep__link">
            {ep.title}
          </a>
        </h3>
        <p className="ep__text">{ep.text}</p>
        <p className="ep__guest">
          <Icon name="mic" size={16} />
          {p.with} {ep.guest}
        </p>
      </div>
      <Wave seed={ep.n} n={44} className="ep__wave" />
    </article>
  );
}

/* ---------------------------------------------------------------------------
   The screening room (Videos): one large screen and a playlist beside it, on
   ink. Choose a film and its picture wipes across the screen from the
   leading edge while the last one draws back, its title rises into the
   caption under the screen, and the green rail (L-071) marks it in the list.
   The play button sits on the screen's edge, half on the picture, like the
   departments' icon squares; the caption is never laid over the picture.
   ------------------------------------------------------------------------- */
export function Theatre({ items, filter }: { items: Video[]; filter?: React.ReactNode }) {
  const m = useMedia();
  const v = m.videos;
  const { rtl } = useSite();
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(items[0]?.slug);
  const shown = items.some((it) => it.slug === active) ? active : items[0]?.slug;
  const cur = items.find((it) => it.slug === shown) ?? items[0];
  const prev = useRef(shown);

  // A new film: wipe its picture in over the last one and roll the caption.
  useLayoutEffect(() => {
    const was = prev.current;
    prev.current = shown;
    if (was === shown || !motionOk() || !root.current) return;
    const q = gsap.utils.selector(root);
    const next = q<HTMLElement>(`.th__slide[data-slug="${shown}"]`)[0];
    const last = q<HTMLElement>(`.th__slide[data-slug="${was}"]`)[0];
    if (!next) return;
    gsap.set(q(".th__slide"), { zIndex: 0 });
    if (last) gsap.set(last, { zIndex: 1 });
    gsap.set(next, { zIndex: 2 });
    gsap.fromTo(next, { clipPath: rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", overwrite: true });
    gsap.fromTo(next.querySelector(".photo__in"), { scale: 1.18, xPercent: rtl ? -6 : 6 }, { scale: 1, xPercent: 0, duration: 1.6, ease: "expo.out", overwrite: true });
    if (last) gsap.fromTo(last.querySelector(".photo__in"), { scale: 1 }, { scale: 1.08, xPercent: rtl ? 4 : -4, duration: 1.1, ease: "power2.in", overwrite: true });
    gsap.fromTo(q(".th__cap > *"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, delay: 0.35, ease: "expo.out", stagger: 0.07, overwrite: true });
    gsap.fromTo(q(".th__play"), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, delay: 0.55, ease: "back.out(1.6)", overwrite: true });
  }, [shown, rtl]);

  if (!cur) return null;
  return (
    <div className="th" ref={root}>
      <div className="th__stage">
        <div className="th__frame">
          <div className="th__screen" data-wipe="">
            {items.map((it) => (
              <div key={it.slug} className="th__slide" data-slug={it.slug} data-active={it.slug === shown}>
                <Photo src={MEDIA_IMAGES.videos[it.slug]} sizes="(max-width: 899px) 100vw, 60vw" />
              </div>
            ))}
          </div>
          <a className="th__play" href="#" aria-label={`${v.watch}: ${cur.title}`}>
            <Icon name="play" size={30} />
          </a>
        </div>
        <div className="th__cap" aria-live="polite">
          <p className="th__now">
            <span className="th__now-bar" aria-hidden />
            {v.now} · {v.series[cur.series].name} · {cur.length}
          </p>
          <h3 className="th__title">{cur.title}</h3>
          <p className="th__text">{cur.text}</p>
        </div>
      </div>

      <div className="th__side">
        {filter}
        <p className="th__head">
          {v.playlist} · {items.length} {v.films}
        </p>
        <ol className="th__list" data-lenis-prevent="">
          {items.map((it, i) => (
            <li key={it.slug}>
              <button type="button" className="th__item" aria-pressed={it.slug === shown} onClick={() => setActive(it.slug)}>
                <span className="th__thumb">
                  <Photo src={MEDIA_IMAGES.videos[it.slug]} sizes="160px" />
                </span>
                <span className="th__meta">
                  <span className="th__idx">
                    {pad(i + 1)} · {it.length}
                  </span>
                  <span className="th__name">{it.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/** The video series' icons. */
export const SERIES_ICONS: Record<Series, IconName> = { guides: "clipboard", inside: "video", doctors: "stethoscope" };

/* ---------------------------------------------------------------------------
   The close every Media page shares: who to write to for a story.
   ------------------------------------------------------------------------- */
export function Press({ index }: { index: string }) {
  const m = useMedia();
  const p = m.press;
  return (
    <section className="mpress sec" id="press">
      <div className="mpress__in">
        <div>
          <BrandLabel index={index}>{p.eyebrow}</BrandLabel>
          <Title lines={p.lines} className="h2" />
        </div>
        <div className="mpress__side">
          <p className="mpress__text" data-reveal="">
            {p.text}
          </p>
          <div className="mpress__actions">
            <Cta href={`mailto:${p.email}`} icon={<Icon name="mail" size={18} />}>
              {p.email}
            </Cta>
            <a className="tlink mpress__call" href={`tel:${p.tel}`} data-reveal="">
              <Icon name="phone" size={18} />
              {p.call}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Marks every match of the search in a text (green underline, the guide's highlight colour). */
export function Marked({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return text;
  const esc = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${esc})`, "gi"));
  return parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : <Fragment key={i}>{p}</Fragment>));
}
