"use client";

import { useRef } from "react";
import type { Blog, Leaflet } from "@/lib/media";
import { DEPARTMENT_IMAGES, MEDIA_IMAGES, SERVICE_IMAGES, TOPIC_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { LogoMark, Photo } from "../../ui";
import { useDetailHref, useMedia } from "../parts";
import { Line, Meta, useEntrance } from "./shared";

const T = {
  en: { label: "Blogs and leaflets", with: "With a leaflet", pages: (n: number) => `${n} pages` },
  ar: { label: "المدونة والمنشورات", with: "مع منشور", pages: (n: number) => (n === 2 ? "صفحتان" : `${n} صفحات`) },
};

/** Which leaflet a post offers, when there is one. Placeholder pairs. */
const GOES_WITH: Record<string, string> = { "questions-for-your-doctor": "before-surgery", "caring-at-home": "your-medicines" };
const COVERS: Record<string, string> = {
  "before-surgery": SERVICE_IMAGES[4],
  "living-with-diabetes": TOPIC_IMAGES.diabetes.src,
  "your-medicines": MEDIA_IMAGES.news["pharmacy-24h"],
  "heart-at-home": TOPIC_IMAGES.heart.src,
  "childhood-vaccines": DEPARTMENT_IMAGES.pediatrics,
};

/** A leaflet drawn as the folded booklet it is. */
function Booklet({ l }: { l: Leaflet }) {
  const t = T[useSite().locale];
  return (
    <span className="mb__book">
      <span className="mb__back" />
      <span className="mb__front">
        <span className="mb__pic">
          <Photo src={COVERS[l.slug]} sizes="200px" />
        </span>
        <b>{l.title}</b>
        <span className="mb__pages">
          {t.pages(l.pages)}
          <Line d="down" />
        </span>
      </span>
    </span>
  );
}

function Post({ b, l, look }: { b: Blog; l?: Leaflet; look: "list" | "pairs" }) {
  const m = useMedia();
  const t = T[useSite().locale];
  const detail = useDetailHref();
  return (
    <a className="mb__post" href={detail("blogs", b.slug)}>
      <span className="mb__photo">
        <span className="mb__clip">
          <Photo src={MEDIA_IMAGES.blogs[b.slug]} sizes="(max-width: 899px) 100vw, 33vw" />
        </span>
        {l && look === "pairs" && <Booklet l={l} />}
      </span>
      <Meta items={[b.topic, m.common.minRead(b.minutes), ...(l ? [t.with] : [])]} />
      <h3>
        <span className="mh-line">{b.title}</span>
      </h3>
    </a>
  );
}

/**
 * Blogs and leaflets, one item in the site map: a post is a page to read, a leaflet
 * a PDF to keep, and a post offers its leaflet when it has one. The leaflets have
 * no files yet, so they are not links; give them their PDF's address when it comes.
 * `look`: "list" sets the leaflets in a list beside two posts; "pairs" lays each leaflet, as a booklet, on its post's photo.
 */
export function Reads({ index, look }: { index: string; look: "list" | "pairs" }) {
  const m = useMedia();
  const t = T[useSite().locale];
  const root = useRef<HTMLElement>(null);
  const leaflet = (b: Blog) => m.leaflets.items.find((l) => l.slug === GOES_WITH[b.slug]);
  const [a, b, c] = m.blogs.items;
  const posts = look === "list" ? [b, c] : [a, b, c];

  useEntrance(root, (tl, q) => {
    tl.from(q(".mb__clip"), { clipPath: "inset(0% 0% 100% 0%)", duration: 1.3, ease: "expo.inOut", stagger: 0.12 })
      .from(q(".mb__clip .photo__in"), { scale: 1.3, duration: 1.8, stagger: 0.12 }, 0.2)
      .from(q(".mb__post > :not(.mb__photo)"), { y: 26, autoAlpha: 0, stagger: 0.05 }, 0.8);
    if (look === "list") tl.from(q(".mb__list"), { clipPath: "inset(0% 0% 0% 100%)", ease: "expo.inOut" }, 0.2).from(q(".mb__list li"), { y: 24, autoAlpha: 0, stagger: 0.07 }, 0.9);
    else tl.from(q(".mb__book"), { y: 90, rotate: 14, autoAlpha: 0, stagger: 0.14 }, 0.9);
  });

  return (
    <section className="sec mb" id="leaflets" data-look={look} ref={root}>
      <SecHead index={index} label={t.label} lines={[m.hub.blogs.lines.join(" ")]} />
      <div className="mb__grid">
        {posts.map((p) => (
          <Post key={p.slug} b={p} l={leaflet(p)} look={look} />
        ))}
        {look === "list" && (
          <div className="mb__list">
            <h3>
              <LogoMark height={26} />
              {m.leaflets.label}
            </h3>
            <ul>
              {m.leaflets.items.map((l) => (
                <li key={l.slug}>
                  <b>{l.title}</b>
                  <span>{t.pages(l.pages)}</span>
                  <Line d="down" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
