"use client";

import { NEWS_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines, Photo } from "./ui";

// The guide's feed rotation: turquoise leads, green supports, yellow is the point.
const STRIPS = ["turquoise", "green", "yellow", "turquoise"] as const;

/**
 * Latest news as the hospital's own posters: a photo under a dark veil, the
 * headline, and the brand's side strip in one of its three colours.
 */
export default function News() {
  const { t } = useSite();
  const nw = t.news;

  return (
    <section className="news sec" id="news">
      <header className="sec__head">
        <div>
          <BrandLabel>{nw.eyebrow}</BrandLabel>
          <Lines lines={nw.lines} className="h2" />
        </div>
        <Cta href="#">{nw.all}</Cta>
      </header>

      <ul className="news__rail">
        {nw.items.map((it, i) => (
          <li key={it.title} data-reveal="">
            <a href="#" className={`poster poster--${STRIPS[i % STRIPS.length]}`}>
              <Photo src={NEWS_IMAGES[i]} sizes="(max-width: 900px) 78vw, 25vw" />
              <span className="poster__veil" aria-hidden />
              <span className="poster__body">
                <span className="poster__strip" aria-hidden />
                <span className="poster__meta">
                  {it.tag} · {it.date}
                </span>
                <span className="poster__title">{it.title}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
