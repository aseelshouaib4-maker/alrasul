"use client";

import { useRef, useState } from "react";
import type { Topic, TopicRef } from "@/lib/media";
import { TOPIC_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { Photo } from "../../ui";
import { useDetailHref, useMedia, useMediaHref } from "../parts";
import { useEntrance } from "./shared";

/** Health topics: ten upright photos, five to a row, a fine white line inside each, open where the name stands. Pointed at, tapped or reached with the keyboard, one closes its line in teal at the edge,
 * says what it covers and links to what there is on it. */
export function Topics({ index }: { index: string }) {
  const m = useMedia();
  const detail = useDetailHref();
  const href = useMediaHref();
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState<string | null>(null);

  useEntrance(root, (tl, q) => {
    const order = { amount: 0.7, from: "start" as const, grid: "auto" as const };
    tl.from(q(".mt__tile"), { clipPath: "inset(50% 50% 50% 50%)", duration: 1.1, ease: "expo.inOut", stagger: order })
      .from(q(".mt__tile .photo__in"), { scale: 1.5, duration: 1.7, stagger: order }, 0.1)
      .from(q(".mt__tile h3"), { y: 24, autoAlpha: 0, stagger: order }, 0.8)
      .from(q(".mt__frame"), { clipPath: "inset(0% 0% 100% 0%)", duration: 0.9, ease: "expo.inOut", stagger: order, clearProps: "clipPath" }, 0.7);
  });

  const link = (r: TopicRef) => (r.kind === "podcasts" ? `${href("podcasts")}/health-${r.n}` : detail(r.kind, r.slug));
  const tile = (t: Topic) => (
    <li key={t.slug} className="mt__tile" data-on={at === t.slug} style={{ "--at": TOPIC_IMAGES[t.slug].at ?? "50% 50%" } as React.CSSProperties}>
      <Photo src={TOPIC_IMAGES[t.slug].src} sizes="(max-width: 899px) 50vw, 20vw" />
      <span className="mt__veil" />
      <span className="mt__frame" />
      <div className="mt__in">
        <h3>
          <button type="button" aria-expanded={at === t.slug} onClick={() => setAt(at === t.slug ? null : t.slug)}>
            {t.name}
          </button>
        </h3>
        <div className="mt__fold">
          <div>
            <p>{t.text}</p>
            <p className="mt__links">
              {t.refs.map((r) => {
                const to = link(r);
                return (
                  <a key={to} href={to}>
                    {m.topics.kinds[r.kind]}
                  </a>
                );
              })}
            </p>
          </div>
        </div>
      </div>
    </li>
  );
  return (
    <section className="sec mt" id="topics" ref={root}>
      <SecHead index={index} label={m.hub.topics.eyebrow} lines={[m.hub.topics.lines.join(" ")]} />
      <ul className="mt__grid">{m.topics.items.map(tile)}</ul>
    </section>
  );
}
