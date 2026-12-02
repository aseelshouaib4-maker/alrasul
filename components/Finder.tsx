"use client";

import { useRef } from "react";
import Image from "next/image";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { HERO_IMAGES, NEWS_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines } from "./ui";

// Each circle: size and position in % of the cluster, and how far it travels (depth).
const PHOTOS = [
  { src: NEWS_IMAGES[2], size: 44, x: 28, y: 22, depth: 0.25 },
  { src: NEWS_IMAGES[1], size: 25, x: 1, y: 6, depth: 0.7 },
  { src: NEWS_IMAGES[3], size: 21, x: 74, y: 3, depth: 1 },
  { src: NEWS_IMAGES[0], size: 29, x: 69, y: 52, depth: 0.5 },
  { src: HERO_IMAGES[0], size: 19, x: 9, y: 66, depth: 0.9 },
];
const SHAPES = [
  { kind: "turquoise", size: 7.5, x: 59, y: 6, depth: 1.3 },
  { kind: "green", size: 4.5, x: 3, y: 48, depth: 1.5 },
  { kind: "yellow", size: 3, x: 95, y: 42, depth: 1.8 },
  { kind: "ring", size: 17, x: 39, y: 76, depth: 0.6 },
];

/**
 * A short prompt to the departments page. The picture is a loose cluster of
 * circles — the one round composition on a site of bars and rectangles — that
 * pops in, floats, and shifts with the scroll and the pointer.
 */
export default function Finder() {
  const { t } = useSite();
  const f = t.finder;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        const cluster = q<HTMLElement>(".find__cluster")[0];
        const items = q<HTMLElement>(".find__c");
        const depth = (el: HTMLElement) => Number(el.dataset.depth);

        // Arrive: each circle pops from nothing, nearest first.
        gsap.from(q(".find__c-f"), {
          scale: 0,
          duration: 1.3,
          ease: "back.out(1.5)",
          stagger: { each: 0.07, from: "center" },
          scrollTrigger: { trigger: cluster, start: "top 78%", once: true },
        });
        // Float: a slow breath, each on its own period.
        q<HTMLElement>(".find__c-f").forEach((el, i) => {
          gsap.to(el, { y: i % 2 ? 10 : -12, duration: 3 + (i % 4) * 0.6, ease: "sine.inOut", repeat: -1, yoyo: true, delay: 1.4 + i * 0.2 });
        });
        // Scroll: nearer circles travel further (continuous travel, so scrubbed).
        items.forEach((el) => {
          gsap.fromTo(
            el,
            { y: 90 * depth(el) },
            { y: -90 * depth(el), ease: "none", scrollTrigger: { trigger: cluster, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });
        // Pointer: the cluster leans toward the cursor.
        const movers = q<HTMLElement>(".find__c-p").map((el, i) => ({
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
          d: depth(items[i]),
        }));
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const r = cluster.getBoundingClientRect();
          const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
          const ny = (e.clientY - (r.top + r.height / 2)) / r.height;
          movers.forEach((m) => {
            m.x(nx * 26 * m.d);
            m.y(ny * 26 * m.d);
          });
        };
        const el = root.current!;
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      });
    },
    { scope: root },
  );

  const style = (c: { size: number; x: number; y: number }) => ({ width: `${c.size}%`, insetInlineStart: `${c.x}%`, top: `${c.y}%` });

  return (
    <section className="find sec" id="find" ref={root}>
      <div className="find__grid">
        <div className="find__copy">
          <BrandLabel index="06">{f.eyebrow}</BrandLabel>
          <Lines lines={f.lines} className="h2" />
          <p className="find__text" data-reveal="">
            {f.text}
          </p>
          <div className="find__actions">
            <Cta href="#services">{f.cta}</Cta>
            <a href="#" className="tlink" data-reveal="">
              {f.link}
            </a>
          </div>
        </div>

        <div className="find__cluster" aria-hidden>
          {PHOTOS.map((c) => (
            <div className="find__c" key={c.src + c.x} data-depth={c.depth} style={style(c)}>
              <div className="find__c-p">
                <div className="find__c-f find__photo">
                  <Image src={c.src} alt="" fill sizes="(max-width: 900px) 45vw, 22vw" />
                </div>
              </div>
            </div>
          ))}
          {SHAPES.map((c) => (
            <div className="find__c" key={c.kind} data-depth={c.depth} style={style(c)}>
              <div className="find__c-p">
                <div className={`find__c-f find__shape find__shape--${c.kind}`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
