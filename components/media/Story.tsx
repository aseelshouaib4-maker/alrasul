"use client";

import { useRef, useState, type ReactNode } from "react";
import { useSite } from "../SiteContext";
import { BrandLabel, Photo } from "../ui";
import { Icon } from "../icons";
import { Title } from "../about/parts";
import { Meta, PlayMark, useEntrance } from "./hub/shared";
import "./hub/hub.css";
import "./archives/archives.css";
import "./story.css";

export type StoryCard = { href: string; img: string; meta: ReactNode[]; title: string };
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
  sections: { title: string; text: string[] }[];
  quote?: { text: string; by: string };
  /** stands above Share, beside the text: a leaflet's download, facts */
  side?: ReactNode;
  more: { label: string; title: string; cards: StoryCard[] };
};

const W = {
  en: { share: "Share", copy: "Copy link", copied: "Link copied", email: "Send by email", print: "Print" },
  ar: { share: "مشاركة", copy: "نسخ الرابط", copied: "تم نسخ الرابط", email: "إرسال بالبريد", print: "طباعة" },
};

/** Copy the address, send it by email, or print the page. */
function Share({ title }: { title: string }) {
  const { locale } = useSite();
  const w = W[locale];
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setDone(true);
      setTimeout(() => setDone(false), 2400);
    } catch {
      /* the browser refused: the address bar still has the link */
    }
  };
  return (
    <div className="st__share">
      <h2>{w.share}</h2>
      <button type="button" onClick={copy}>
        <Icon name={done ? "check" : "clipboard"} size={20} />
        <span aria-live="polite">{done ? w.copied : w.copy}</span>
      </button>
      <button type="button" onClick={() => (location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(location.href)}`)}>
        <Icon name="mail" size={20} />
        {w.email}
      </button>
      <button type="button" onClick={() => window.print()}>
        <Icon name="file-text" size={20} />
        {w.print}
      </button>
    </div>
  );
}

/**
 * The inside page of anything that reads like a blog post: news, leaflets, articles,
 * success stories. The photo opens the page with the title on a white card over its foot;
 * then the text, with Share beside it; then three more. Goes inside <main>, before LetsConnect
 * (index "03"), under a Header that is not `solid`.
 */
export function Story({ label, title, meta, photo, film, lead, sections, quote, side, more }: StoryProps) {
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
            <Title as="h1" lines={[title]} />
            <Meta items={meta} />
          </div>
        </header>
        <div className="sec st__read">
          <aside>
            {side}
            <Share title={title} />
          </aside>
          <div className="st__text">
            <p className="st__lead">{lead}</p>
            {sections.map((s, i) => (
              <section key={s.title}>
                <h2>{s.title}</h2>
                {s.text.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                {i === 0 && quote && (
                  <figure>
                    <blockquote>{quote.text}</blockquote>
                    <figcaption>{quote.by}</figcaption>
                  </figure>
                )}
              </section>
            ))}
          </div>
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
