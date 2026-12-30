"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { useSite } from "../SiteContext";
import { BrandLabel, Photo } from "../ui";
import { Icon } from "../icons";
import { Title } from "../about/parts";
import { Meta, PlayMark, useEntrance } from "./hub/shared";
import "./hub/hub.css";
import "./archives/archives.css";
import "./story.css";

export type StoryCard = { href: string; img: string; meta: ReactNode[]; title: string };
/** What can stand in the text, between two parts. Captions are optional everywhere. */
export type StoryBlock =
  /** a photo across the whole page, or across the text */
  | { type: "photo"; src: string; caption?: string; wide?: boolean }
  /** two photos side by side, one under the other on a phone */
  | { type: "pair"; photos: { src: string; caption?: string }[] }
  /** a video, behind its cover until Play; `play` is the button's name */
  | { type: "film"; src: string; cover: string; caption?: string; play: string }
  /** a smaller heading, with its text */
  | { type: "sub"; title: string; text: string[] }
  /** one sentence to remember: the page's own words, nobody's quote */
  | { type: "highlight"; text: string };
export type StorySection = { title: string; text: string[]; blocks?: StoryBlock[] };
export type StoryProps = {
  /** what it is, beside the green dash: a category, "Success stories"... */
  label: string;
  title: string;
  /** small facts under the title: date, team, minutes */
  meta: ReactNode[];
  photo: string;
  /** a film in the photo's place, which stays as its cover until Play; `play` is the button's name, `watch` the words under it */
  film?: { src: string; play: string; watch: string; length: string };
  lead: string;
  sections: StorySection[];
  quote?: { text: string; by: string };
  /** stands under the first lines: a leaflet's download, facts */
  side?: ReactNode;
  /** closes the title card, under a line: a leaflet's download */
  foot?: ReactNode;
  more: { label: string; title: string; cards: StoryCard[] };
};

const W = {
  en: { share: "Share", copy: "Copy link", copied: "Link copied", email: "Send by email", print: "Print" },
  ar: { share: "مشاركة", copy: "نسخ الرابط", copied: "تم نسخ الرابط", email: "إرسال بالبريد", print: "طباعة" },
};

/** One small icon in the title card. A phone opens its own share sheet; a computer, three choices. */
function Share({ title }: { title: string }) {
  const { locale } = useSite();
  const w = W[locale];
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      box.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  const press = () => {
    if (typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches) return void navigator.share({ title, url: location.href }).catch(() => {});
    setDone(false);
    setOpen((o) => !o);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setDone(true);
    } catch {
      /* the browser refused: the address bar still has the link */
    }
  };
  return (
    <div className="st__share" ref={box}>
      <button type="button" className="st__shareicon" aria-label={w.share} title={w.share} aria-expanded={open} onClick={press}>
        <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="18" cy="5" r="2.6" />
          <circle cx="6" cy="12" r="2.6" />
          <circle cx="18" cy="19" r="2.6" />
          <path d="M8.3 10.7l7.4-4.4M8.3 13.3l7.4 4.4" />
        </svg>
      </button>
      {open && (
        <div className="st__sharelist">
          <button type="button" onClick={copy}>
            <Icon name={done ? "check" : "clipboard"} size={19} />
            <span aria-live="polite">{done ? w.copied : w.copy}</span>
          </button>
          <button type="button" onClick={() => (location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(location.href)}`)}>
            <Icon name="mail" size={19} />
            {w.email}
          </button>
          <button type="button" onClick={() => window.print()}>
            <Icon name="file-text" size={19} />
            {w.print}
          </button>
        </div>
      )}
    </div>
  );
}

const Shot = ({ src, caption, sizes, className }: { src: string; caption?: string; sizes: string; className?: string }) => (
  <figure className={className ? `st__shot ${className}` : "st__shot"}>
    <span>
      <Photo src={src} sizes={sizes} />
    </span>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

function Film({ b }: { b: Extract<StoryBlock, { type: "film" }> }) {
  const [on, setOn] = useState(false);
  return (
    <figure className="st__shot st__film">
      <span>
        {on ? (
          <video src={b.src} controls autoPlay playsInline tabIndex={0} ref={(v) => v?.focus({ preventScroll: true })} />
        ) : (
          <>
            <Photo src={b.cover} sizes="100vw" />
            <button type="button" className="st__filmplay" aria-label={b.play} onClick={() => setOn(true)}>
              <i>
                <PlayMark />
              </i>
            </button>
          </>
        )}
      </span>
      {b.caption && <figcaption>{b.caption}</figcaption>}
    </figure>
  );
}

function Block({ b }: { b: StoryBlock }) {
  if (b.type === "photo") return <Shot src={b.src} caption={b.caption} sizes="100vw" />;
  if (b.type === "film") return <Film b={b} />;
  if (b.type === "highlight") return <p className="st__key">{b.text}</p>;
  if (b.type === "pair")
    return (
      <div className="st__pair">
        {b.photos.map((x) => (
          <Shot key={x.src} {...x} sizes="(max-width: 899px) 100vw, 50vw" />
        ))}
      </div>
    );
  return (
    <>
      <h3>{b.title}</h3>
      {b.text.map((t) => (
        <p key={t}>{t}</p>
      ))}
    </>
  );
}

/** The text in runs: a photo across the whole page ends one, and the text goes on under it. */
type Run = { parts: { title?: string; text: string[]; blocks: StoryBlock[]; first?: boolean }[]; wide?: Extract<StoryBlock, { type: "photo" }> };
function runs(sections: StorySection[]): Run[] {
  const all: Run[] = [{ parts: [] }];
  sections.forEach((s, i) => {
    let part: Run["parts"][number] = { title: s.title, text: s.text, blocks: [], first: i === 0 };
    all[all.length - 1].parts.push(part);
    (s.blocks ?? []).forEach((b, k, list) => {
      if (b.type !== "photo" || !b.wide) return void part.blocks.push(b);
      all[all.length - 1].wide = b;
      all.push({ parts: [] });
      if (k < list.length - 1) all[all.length - 1].parts.push((part = { text: [], blocks: [] }));
    });
  });
  return all.filter((r) => r.parts.length || r.wide);
}

/**
 * The inside page of anything that reads like a blog post: news, leaflets, articles,
 * success stories. The photo opens the page with the title on a white card over its foot;
 * with Share beside the title; then the text; then three more. Goes inside <main>, before LetsConnect
 * (index "03"), under a Header that is not `solid`.
 */
export function Story({ label, title, meta, photo, film, lead, sections, quote, side, foot, more }: StoryProps) {
  const top = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  useEntrance(
    top,
    (tl, q) => {
      tl.from(q(".st__photo .photo__in"), { scale: 1.18, duration: 2 }).from(q(".st__card"), { y: 90, autoAlpha: 0, duration: 1.3 }, 0.4);
    },
    "top bottom",
  );
  return (
    <div className="mh st">
      <article>
        <header className="st__top" ref={top} data-film={film ? (on ? "on" : "cover") : undefined}>
          <div className="st__photo">
            {film && on ? (
              <video src={film.src} controls autoPlay playsInline tabIndex={0} ref={(v) => v?.focus({ preventScroll: true })} />
            ) : (
              <Photo src={photo} sizes="100vw" priority />
            )}
            {film && !on && (
              <button type="button" className="st__play" aria-label={film.play} onClick={() => setOn(true)}>
                <span className="st__mark">
                  <PlayMark />
                </span>
                <b>{film.watch}</b>
                <span className="st__bar" dir="ltr">
                  <span>0:00</span>
                  <i />
                  <span>{film.length}</span>
                </span>
              </button>
            )}
          </div>
          <div className="st__card">
            <BrandLabel index="01">{label}</BrandLabel>
            <div className="st__name">
              <Title as="h1" lines={[title]} />
              <Share title={title} />
            </div>
            <Meta items={meta} />
            {foot && <div className="st__foot">{foot}</div>}
          </div>
        </header>
        <div className="st__body">
          {runs(sections).map((r, n) => (
            <Fragment key={n}>
              <div className="sec st__read">
                <div className="st__text">
                  {n === 0 && <p className="st__lead">{lead}</p>}
                  {n === 0 && side && <div className="st__side">{side}</div>}
                  {r.parts.map((s, i) => (
                    <section key={s.title ?? i}>
                      {s.title && <h2>{s.title}</h2>}
                      {s.text.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                      {s.first && quote && (
                        <figure className="st__quote">
                          <blockquote>{quote.text}</blockquote>
                          <figcaption>{quote.by}</figcaption>
                        </figure>
                      )}
                      {s.blocks.map((b, k) => (
                        <Block key={k} b={b} />
                      ))}
                    </section>
                  ))}
                </div>
              </div>
              {r.wide && <Shot src={r.wide.src} caption={r.wide.caption} sizes="100vw" className="st__wide" />}
            </Fragment>
          ))}
        </div>
      </article>
      <section className="sec st__more">
        <header className="ab-head">
          <div>
            <BrandLabel index="02">{more.label}</BrandLabel>
            <Title lines={[more.title]} className="h2" />
          </div>
        </header>
        <ul className="an__grid">
          {more.cards.map((c) => (
            <li key={c.href}>
              <a href={c.href}>
                <span className="an__photo">
                  <Photo src={c.img} sizes="(max-width: 899px) 100vw, 30vw" />
                </span>
                <Meta items={c.meta} />
                <span className="an__title">
                  <i aria-hidden />
                  <h3>
                    <span className="mh-line">{c.title}</span>
                  </h3>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
