"use client";

import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { Flip } from "gsap/Flip";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { mediaDictionaries, type DetailKind, type Episode, type Field, type MediaPage, type Series, type Video } from "@/lib/media";
import { LEAFLET_IMAGES, MEDIA_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta, LogoMark, Photo } from "../ui";
import { Icon, type IconName } from "../icons";
import { Title } from "../about/parts";
import { FilterSheet, openSheet, type Choice } from "../FilterSheet";
import { departmentPageWords } from "@/lib/departmentPage";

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
  return (kind: DetailKind | "videos", slug: string) => `/${locale}/media/${kind}/${slug}`;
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
            // Only those still hidden: a visible one may be sliding to a new place in a filtered list.
            gsap.to(hidden, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true });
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
   chosen one; choose another and the block slides over to it. On phones, one
   Filter button beside the choice made, and the choices on a sheet.
   ------------------------------------------------------------------------- */
export function Filter<K extends string>({
  label,
  options,
  value,
  onChange,
  tone = "light",
}: {
  label: string;
  options: (Choice<K> & { n?: number })[];
  value: K;
  onChange: (k: K) => void;
  tone?: "light" | "dark";
}) {
  const root = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  const sheet = useRef<HTMLDialogElement>(null);
  const w = departmentPageWords[useSite().locale];
  const now = options.find((o) => o.key === value)!;
  const first = options[0]; // "All"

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
    <>
      <div className={`mfilter mfilter--${tone}`} role="group" aria-label={label} ref={root}>
        <span className="mfilter__mark" ref={mark} aria-hidden />
        {options.map((o) => (
          <button key={o.key} type="button" className="mfilter__chip" aria-pressed={value === o.key} onClick={() => onChange(o.key)}>
            {o.label}
            {o.n !== undefined && <span className="mfilter__n">{o.n}</span>}
          </button>
        ))}
      </div>
      <div className="mpick">
        <button type="button" className="mpick__open" aria-haspopup="dialog" onClick={() => openSheet(sheet)}>
          <Icon name="sliders" size={20} />
          {w.filter}
        </button>
        <button type="button" className="mpick__now" tabIndex={-1} onClick={() => openSheet(sheet)}>
          <span>{now.label}</span>
        </button>
        {value !== first.key && (
          <button type="button" className="mpick__x" aria-label={`${w.remove}: ${now.label}`} onClick={() => onChange(first.key)}>
            <Icon name="close" size={18} />
          </button>
        )}
        <FilterSheet sheet={sheet} title={label} value={value} options={options} onPick={onChange} />
      </div>
    </>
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
  kind?: "news" | "blogs" | "leaflets";
  variant?: "grid" | "row" | "feature";
  /** a line above the date, as "Featured story" */
  label?: string;
  sizes?: string;
}) {
  const detail = useDetailHref();
  return (
    <article className={`ncard ncard--${variant}`}>
      <div className="ncard__ph">
        <Photo src={kind === "leaflets" ? LEAFLET_IMAGES[item.slug] : MEDIA_IMAGES[kind][item.slug]} sizes={sizes ?? "(max-width: 899px) 100vw, 30vw"} />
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
