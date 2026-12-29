"use client";

import { useRef, useState } from "react";
import { BLOG_FOCUS, MEDIA_IMAGES } from "@/lib/testImages";
import { SecHead } from "../../about/parts";
import { useSite } from "../../SiteContext";
import { Photo } from "../../ui";
import { useDetailHref, useMedia } from "../parts";
import { Line, two, useEntrance } from "./shared";

const T = {
  en: { label: "Blogs and leaflets", leaflet: "Download the leaflet", pages: (n: number) => `${n} pages` },
  ar: { label: "المدونة والمنشورات", leaflet: "تنزيل المنشور", pages: (n: number) => (n === 2 ? "صفحتان" : `${n} صفحات`) },
};

/**
 * Which leaflet a post offers, when there is one. Placeholder pairs. `file` is the
 * PDF's address: until the hospital sends it, the offer shows but is not a link.
 */
const LEAFLETS: Record<string, { slug: string; file?: string }> = {
  "questions-for-your-doctor": { slug: "before-surgery" },
  "caring-at-home": { slug: "your-medicines" },
};

/**
 * Blogs and leaflets, one thing (site map: blogs/leaflets): each panel is a post to
 * read, and a post can offer its leaflet to keep. Four photo panels side by side; the
 * one pointed at opens, and the first is open at rest. On a phone all four are open.
 */
export function Reads({ index }: { index: string }) {
  const m = useMedia();
  const t = T[useSite().locale];
  const detail = useDetailHref();
  const root = useRef<HTMLElement>(null);
  const [on, setOn] = useState(0);
  const byTouch = useRef(false);

  useEntrance(root, (tl, q) => {
    tl.from(q(".mb__panel"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", stagger: 0.1, clearProps: "clipPath" });
  });

  return (
    <section className="sec mb" id="leaflets" ref={root}>
      <SecHead index={index} label={t.label} lines={[m.hub.blogs.lines.join(" ")]} />
      <div className="mb__room">
        <ul className="mb__row" onPointerLeave={(e) => e.pointerType === "mouse" && setOn(0)}>
          {m.blogs.items.slice(0, 4).map((b, i) => {
            const offer = LEAFLETS[b.slug];
            const leaflet = offer && m.leaflets.items.find((l) => l.slug === offer.slug);
            const words = leaflet && (
              <>
                {t.leaflet}
                <small>{t.pages(leaflet.pages)}</small>
                <Line d="down" />
              </>
            );
            return (
              <li
                className="mb__panel"
                key={b.slug}
                data-on={i === on}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
                onFocus={(e) => e.target.matches(":focus-visible") && setOn(i)}
              >
                <a
                  className="mb__post"
                  href={detail("blogs", b.slug)}
                  aria-label={b.title}
                  aria-describedby={`mb-${i}`}
                  onPointerDown={(e) => (byTouch.current = e.pointerType !== "mouse")}
                  onClick={(e) => {
                    // On a tablet the first tap opens the panel, the second the post.
                    if (!byTouch.current || i === on || !matchMedia("(min-width: 900px)").matches) return;
                    e.preventDefault();
                    setOn(i);
                  }}
                >
                  <span className="mb__photo" aria-hidden style={{ "--at": BLOG_FOCUS[b.slug] } as React.CSSProperties}>
                    <Photo src={MEDIA_IMAGES.blogs[b.slug]} sizes="(max-width: 899px) 100vw, 48vw" />
                  </span>
                  <span className="mb__top" aria-hidden>
                    <span className="mb__n">{two(i + 1)}</span>
                    <Line d="arrow" />
                  </span>
                  <span className="mb__name" aria-hidden>
                    {b.title}
                  </span>
                </a>
                <div className="mb__words">
                  <h3 aria-hidden>{b.title}</h3>
                  <p id={`mb-${i}`}>{b.text}</p>
                  {words && (offer.file ? <a className="mb__leaflet" href={offer.file} download>{words}</a> : <span className="mb__leaflet">{words}</span>)}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
