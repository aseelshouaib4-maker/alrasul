"use client";

import { useRef } from "react";
import { LEAFLET_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Photo } from "../../ui";
import { Download, PAGES } from "../Download";
import { useDetailHref, useMedia } from "../parts";
import { Swipe } from "./Swipe";
import { Meta, useEntrance } from "./shared";

const LABEL = { en: "Leaflets", ar: "المنشورات" };

/**
 * Leaflets, a row of booklets that tilt when pointed at; on phones, a row to swipe. Each is one item with two forms
 * (site map: blogs/leaflets): the booklet opens its page to read, the icon on its foot downloads it.
 */
export function Reads({ index }: { index: string }) {
  const m = useMedia();
  const { locale } = useSite();
  const detail = useDetailHref();
  const root = useRef<HTMLElement>(null);
  const items = m.leaflets.items.slice(0, 5);

  useEntrance(root, (tl, q) => {
    tl.from(q(".mb__shelf li"), { y: 120, rotate: 9, autoAlpha: 0, stagger: 0.1 }).from(q(".mb__pic .photo__in"), { scale: 1.35, duration: 1.8, stagger: 0.1 }, 0.1);
  });

  return (
    <section className="sec mb" id="leaflets" ref={root}>
      <SecHead index={index} label={LABEL[locale]} lines={[m.hub.blogs.lines.join(" ")]} />
      <Swipe n={items.length} className="mb__shelf">
        {items.map((l) => (
          <li key={l.slug}>
            <article className="mb__book">
              <span className="mb__back" />
              <div className="mb__front">
                <span className="mb__pic">
                  <Photo src={LEAFLET_IMAGES[l.slug]} sizes="(max-width: 899px) 240px, 18vw" />
                </span>
                <h3>
                  <a href={detail("leaflets", l.slug)}>{l.title}</a>
                </h3>
                <p>{l.text}</p>
                <div className="mb__foot">
                  <Meta items={[PAGES[locale](l.pages)]} />
                  <Download l={l} small />
                </div>
              </div>
            </article>
          </li>
        ))}
      </Swipe>
    </section>
  );
}
