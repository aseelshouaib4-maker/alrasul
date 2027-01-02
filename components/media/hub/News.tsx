"use client";

import { useRef } from "react";
import { MEDIA_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { Cta, Photo } from "../../ui";
import { useDetailHref, useMedia, useMediaHref } from "../parts";
import { Meta, useEntrance } from "./shared";

/** The newest story on a large photo, its words on a white card over the foot; the next three beside it. */
export function News({ index }: { index: string }) {
  const m = useMedia();
  const n = m.news;
  const href = useMediaHref();
  const detail = useDetailHref();
  const root = useRef<HTMLElement>(null);
  const [lead, ...rest] = n.items;

  useEntrance(root, (tl, q) => {
    tl.from(q(".mn__photo"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" })
      .from(q(".mn__photo .photo__in"), { scale: 1.35, duration: 1.9 }, 0.2)
      .from(q(".mn__card"), { y: 90, autoAlpha: 0 }, 0.75)
      .from(q(".mn__bar"), { scaleY: 0 }, 1.1)
      .from(q(".mn__row"), { y: 60, autoAlpha: 0, stagger: 0.12 }, 0.6);
  });

  return (
    <section className="sec mn" id="news" ref={root}>
      <SecHead index={index} label={m.hub.news.eyebrow} lines={[m.hub.news.lines.join(" ")]}>
        <Cta className="mh-top" href={href("news")}>{m.hub.news.all}</Cta>
      </SecHead>
      <div className="mn__grid">
        <a className="mn__lead" href={detail("news", lead.slug)}>
          <span className="mn__photo">
            <Photo src={MEDIA_IMAGES.news[lead.slug]} />
          </span>
          <span className="mn__card">
            <Meta items={[n.cats[lead.cat], lead.date]} />
            <span className="mn__title">
              <i className="mn__bar" aria-hidden />
              <h3>{lead.title}</h3>
            </span>
            <span className="mn__text">{lead.text}</span>
          </span>
        </a>
        <ul>
          {rest.slice(0, 3).map((it) => (
            <li key={it.slug} className="mn__row">
              <a href={detail("news", it.slug)}>
                <span className="mn__small">
                  <Photo src={MEDIA_IMAGES.news[it.slug]} sizes="200px" />
                </span>
                <span>
                  <Meta items={[it.date]} />
                  <h3>
                    <span className="mh-line">{it.title}</span>
                  </h3>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <Cta className="mh-end" href={href("news")}>{m.hub.news.all}</Cta>
    </section>
  );
}
