"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import type { Locale } from "@/lib/content";
import type { DETAIL_KINDS } from "@/lib/media";
import { LEAFLET_IMAGES, MEDIA_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { BrandLabel, Photo } from "../ui";
import { Icon } from "../icons";
import { Curtain, Title } from "../about/parts";
import { Download } from "./Download";
import { FIELD_TONES, NewsCard, pad, useDetailHref, useMedia, useMediaHref } from "./parts";

type Kind = (typeof DETAIL_KINDS)[number];

/** What every kind of details page needs, whatever it is about. */
function useEntry(kind: Kind, slug: string) {
  const m = useMedia();
  const href = useMediaHref();
  const list = m[kind].items;
  const i = list.findIndex((x) => x.slug === slug);
  const it = list[i];
  const next = list[(i + 1) % list.length];
  const article = "abstract" in it ? it : null;
  const leaflet = "pages" in it ? it : null;
  return {
    title: it.title,
    date: it.date,
    lead: "text" in it ? it.text : null,
    abstract: article?.abstract ?? null,
    kindLabel: article ? article.kind : leaflet ? leaflet.topic : "cat" in it ? m.news.cats[it.cat] : "",
    tone: article ? FIELD_TONES[article.field] : "cat" in it && it.cat === "heart" ? "red" : "turquoise",
    by: "by" in it ? it.by : null,
    minutes: "minutes" in it ? it.minutes : null,
    photo: kind === "articles" ? null : kind === "leaflets" ? LEAFLET_IMAGES[slug] : MEDIA_IMAGES[kind][slug],
    leaflet,
    parent: kind === "leaflets" ? { label: m.leaflets.label, href: `${href("overview")}#leaflets` } : { label: m.tabs[kind].label, href: href(kind) },
    next: { slug: next.slug, title: next.title },
    // the three after the next one, which has the band at the foot of the page to itself
    related: [2, 3, 4].map((k) => list[(i + k) % list.length]).filter((x) => x.slug !== slug && x.slug !== next.slug),
  };
}

/** Copy the address, send it by email, or print the page. */
function Share({ title }: { title: string }) {
  const m = useMedia();
  const d = m.detail;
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
    <div className="dt__share">
      <h2 className="dt__h">{d.share}</h2>
      <ul>
        <li>
          <button type="button" onClick={copy}>
            <Icon name={done ? "check" : "clipboard"} size={20} />
            <span aria-live="polite">{done ? d.copied : d.copy}</span>
          </button>
        </li>
        <li>
          <button type="button" onClick={() => (location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(location.href)}`)}>
            <Icon name="mail" size={20} />
            {d.email}
          </button>
        </li>
        <li>
          <button type="button" onClick={() => window.print()}>
            <Icon name="file-text" size={20} />
            {d.print}
          </button>
        </li>
      </ul>
    </div>
  );
}

/**
 * The details page for a story, an article or a leaflet. The title opens it
 * on white; a story's photo then runs the width of the page, and an article,
 * which has none, opens on its summary instead. Beside the text, the contents
 * follow along, the green rail (L-071) marking the part you are reading.
 */
function Body({ kind, slug }: { kind: Kind; slug: string }) {
  const root = useRef<HTMLElement>(null);
  const { ready, locale, scrollTo } = useSite();
  const m = useMedia();
  const d = m.detail;
  const b = d.body[kind];
  const e = useEntry(kind, slug);
  const detail = useDetailHref();
  const [part, setPart] = useState(0);
  useReveals(root, ready);

  useGSAP(
    () => {
      if (!ready) return;
      gsap.utils.toArray<HTMLElement>(".dt__part", root.current).forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: "top 26%", end: "bottom 26%", onToggle: (self) => self.isActive && setPart(i) });
      });
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".dt__crumbs, .dt__meta", { y: 18, opacity: 0, duration: 1.1, delay: 0.25, ease: "expo.out", stagger: 0.12 });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  const go = (i: number) => {
    const el = root.current?.querySelector<HTMLElement>(`#part-${i + 1}`);
    if (!el) return;
    scrollTo(el.getBoundingClientRect().top + scrollY - innerHeight * 0.2, { duration: 1.2 });
    el.focus({ preventScroll: true });
  };
  const facts = [{ label: d.kind, value: e.kindLabel }, ...b.facts];

  return (
    <>
      <main ref={root} className="ab md dt" id="top" data-kind={kind}>
        <article>
          <header className="dt__head" data-tone={e.tone}>
            <nav className="dt__crumbs" aria-label={m.common.breadcrumb}>
              <ol>
                <li>
                  <a href={`/${locale}`}>{m.common.home}</a>
                </li>
                <li>
                  <a href={`/${locale}/media#${kind}`}>{m.title}</a>
                </li>
                <li>
                  <a href={e.parent.href}>{e.parent.label}</a>
                </li>
              </ol>
            </nav>
            <Title as="h1" lines={[e.title]} className="dt__title" effect="blur" />
            <p className="dt__meta">
              <span className="acard__field">{e.kindLabel}</span>
              <span>{e.date}</span>
              {e.by && (
                <span>
                  {m.articles.by} {e.by}
                </span>
              )}
              {e.minutes && (
                <span className="acard__time">
                  <Icon name="clock" size={16} />
                  {m.common.minRead(e.minutes)}
                </span>
              )}
            </p>
          </header>

          {e.photo && (
            <div className="dt__photo" data-wipe="">
              <div className="dt__drift" data-parallax="">
                <Photo src={e.photo} sizes="100vw" priority />
              </div>
            </div>
          )}

          <div className="dt__grid">
            <nav className="dt__toc" aria-label={d.contents}>
              <p className="dt__h">{d.contents}</p>
              <ol>
                {b.sections.map((s, i) => (
                  <li key={s.title}>
                    <button type="button" aria-current={part === i ? "true" : undefined} onClick={() => go(i)}>
                      {s.title}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="dt__body">
              {e.abstract ? (
                <div className="dt__sum" data-reveal="">
                  <h2 className="dt__h">{d.summary}</h2>
                  <p>{e.abstract}</p>
                </div>
              ) : (
                <p className="dt__lead" data-ink="">
                  {e.lead}
                </p>
              )}
              {b.sections.map((s, i) => (
                <section key={s.title} className="dt__part">
                  <h2 id={`part-${i + 1}`} tabIndex={-1} data-split="">
                    {s.title}
                  </h2>
                  {s.text.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                  {i === 0 && (
                    <figure className="dt__quote">
                      <blockquote data-ink="">{b.quote.text}</blockquote>
                      <figcaption>{b.quote.by}</figcaption>
                    </figure>
                  )}
                </section>
              ))}
            </div>

            <aside className="dt__side">
              {e.leaflet && <Download l={e.leaflet} />}
              <div className="dt__facts" data-reveal="end">
                <h2 className="dt__h">{d.facts}</h2>
                <dl>
                  {facts.map((f) => (
                    <div key={f.label}>
                      <dt>{f.label}</dt>
                      <dd>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <Share title={e.title} />
            </aside>
          </div>
        </article>

        <section className="sec dt__rel">
          <header className="ab-head">
            <div>
              <BrandLabel>{d.related[kind]}</BrandLabel>
              <Title lines={d.relatedLines[kind]} className="h2" />
            </div>
          </header>
          {kind === "articles" ? (
            <ul className="acards">
              {e.related.map((x, i) => {
                const a = m.articles.items.find((y) => y.slug === x.slug)!;
                return (
                  <li key={a.slug} data-reveal="">
                    <article className="acard" data-tone={FIELD_TONES[a.field]}>
                      <div className="acard__top">
                        <p className="acard__field">{m.articles.fields[a.field]}</p>
                        <span className="acard__num" aria-hidden>
                          {pad(i + 1)}
                        </span>
                      </div>
                      <p className="acard__kind">{a.kind}</p>
                      <h3 className="acard__title">
                        <a href={detail("articles", a.slug)} className="acard__link">
                          {a.title}
                        </a>
                      </h3>
                      <p className="acard__foot">
                        <span>{a.date}</span>
                        <span className="acard__time">
                          <Icon name="clock" size={15} />
                          {m.common.minRead(a.minutes)}
                        </span>
                      </p>
                    </article>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="ngrid">
              {e.related.map((x) => {
                const it = m[kind].items.find((y) => y.slug === x.slug)!;
                return (
                  <li key={it.slug} data-reveal="">
                    <NewsCard item={it} kind={kind} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <a className="dt__next" href={detail(kind, e.next.slug)}>
          <span className="dt__next-l">{d.next}</span>
          <span className="dt__next-t">{e.next.title}</span>
        </a>
        <LetsConnect />
      </main>
      <Footer />
    </>
  );
}

export default function Details({ locale, kind, slug }: { locale: Locale; kind: Kind; slug: string }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header solid current="/media" />
      <Body kind={kind} slug={slug} />
    </SiteProvider>
  );
}
