"use client";

import { useRef } from "react";
import type { Leaflet } from "@/lib/media";
import { DEPARTMENT_IMAGES, MEDIA_IMAGES, SERVICE_IMAGES, TOPIC_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Photo } from "../../ui";
import { useDetailHref, useMedia } from "../parts";
import { Line, Meta, useEntrance } from "./shared";

const T = {
  en: { label: "Blogs and leaflets", pages: (n: number) => `${n} pages` },
  ar: { label: "المدونة والمنشورات", pages: (n: number) => (n === 2 ? "صفحتان" : `${n} صفحات`) },
};

const COVERS: Record<string, string> = {
  "before-surgery": SERVICE_IMAGES[4],
  "living-with-diabetes": TOPIC_IMAGES.diabetes.src,
  "your-medicines": MEDIA_IMAGES.news["pharmacy-24h"],
  "heart-at-home": TOPIC_IMAGES.heart.src,
  "childhood-vaccines": DEPARTMENT_IMAGES.pediatrics,
};
/** Each leaflet's PDF address, by slug. A booklet becomes a download link once its file is here. */
const FILES: Record<string, string> = {};

/** A leaflet drawn as the folded booklet it is. */
function Booklet({ l }: { l: Leaflet }) {
  const t = T[useSite().locale];
  const sheet = (
    <>
      <span className="mb__back" />
      <span className="mb__front">
        <span className="mb__pic">
          <Photo src={COVERS[l.slug]} sizes="(max-width: 899px) 200px, 18vw" />
        </span>
        <h3>{l.title}</h3>
        <span className="mb__pages">
          {t.pages(l.pages)}
          <Line d="down" />
        </span>
      </span>
    </>
  );
  const file = FILES[l.slug];
  return file ? (
    <a className="mb__book" href={file} download>
      {sheet}
    </a>
  ) : (
    <span className="mb__book">{sheet}</span>
  );
}

/** Blogs and leaflets, one item in the site map: the leaflets as a row of booklets that tilt when pointed at, the blog posts as titles below. */
export function Reads({ index }: { index: string }) {
  const m = useMedia();
  const t = T[useSite().locale];
  const detail = useDetailHref();
  const root = useRef<HTMLElement>(null);

  useEntrance(root, (tl, q) => {
    tl.from(q(".mb__shelf li"), { y: 120, rotate: 9, autoAlpha: 0, stagger: 0.1 })
      .from(q(".mb__pic .photo__in"), { scale: 1.35, duration: 1.8, stagger: 0.1 }, 0.1)
      .from(q(".mb__posts li"), { y: 34, autoAlpha: 0, stagger: 0.08 }, 0.7);
  });

  return (
    <section className="sec mb" id="leaflets" ref={root}>
      <SecHead index={index} label={t.label} lines={[m.hub.blogs.lines.join(" ")]} />
      <ul className="mb__shelf">
        {m.leaflets.items.slice(0, 5).map((l) => (
          <li key={l.slug}>
            <Booklet l={l} />
          </li>
        ))}
      </ul>
      <ul className="mb__posts">
        {m.blogs.items.slice(0, 4).map((b) => (
          <li key={b.slug}>
            <a href={detail("blogs", b.slug)}>
              <Meta items={[b.topic, m.common.minRead(b.minutes)]} />
              <h3>
                <span className="mh-line">{b.title}</span>
              </h3>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
