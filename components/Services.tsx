"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { SERVICE_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Lines, Photo } from "./ui";

/** Each service's own page. None exists yet, so the links go nowhere for now. */
const serviceHref = (_i: number) => "#";
/** A placeholder link must not throw the page back to the top. */
const stayPut = (e: React.MouseEvent<HTMLAnchorElement>) => {
  if (e.currentTarget.getAttribute("href") === "#") e.preventDefault();
};

/**
 * Featured services. The page scrolls straight through; pointing at a service
 * selects it: its name grows while the others stay small, the brand bar slides
 * to it, its photo wipes over the last one and the description changes. Every
 * change starts on the first frame (out-eases only), so it answers the pointer
 * at once. Keyboard focus selects the same way. Each name is the link to its
 * service's page, so the section needs no button of its own.
 */
export default function Services() {
  const { t } = useSite();
  const s = t.services;
  const root = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const api = useRef<{ show: (i: number) => void }>({ show: () => {} });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const q = gsap.utils.selector(root);
        const layers = q<HTMLElement>(".svc__layer");
        const caps = q<HTMLElement>(".svc__cap");
        const rows = q<HTMLElement>(".svc__row");
        const bar = q<HTMLElement>(".svc__bar")[0];
        let z = 1;

        gsap.set(layers, { clipPath: (i: number) => (i === activeRef.current ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)") });
        gsap.set(caps, { autoAlpha: (i: number) => (i === activeRef.current ? 1 : 0) });
        // The selected name grows (CSS) while the brand bar travels to it, so the
        // bar is drawn from the rows' live positions on every frame of the move.
        const track = { p: 1 };
        let from = activeRef.current;
        let to = activeRef.current;
        // Measured on the list items: their fly-in leaves a transform on them, which
        // makes a row's own offsetTop count from its item (always 0), not from the list.
        const top = (row: HTMLElement) => row.parentElement!.offsetTop;
        const draw = () => {
          const a = rows[from];
          const b = rows[to];
          gsap.set(bar, {
            y: top(a) + (top(b) - top(a)) * track.p,
            height: a.offsetHeight + (b.offsetHeight - a.offsetHeight) * track.p,
          });
        };
        const place = (i: number, instant = false) => {
          from = instant ? i : to;
          to = i;
          if (instant) {
            track.p = 1;
            return draw();
          }
          gsap.fromTo(track, { p: 0 }, { p: 1, duration: 0.55, ease: "power3.out", onUpdate: draw, overwrite: true });
        };
        place(activeRef.current, true);
        // The rows keep changing size after the bar's own move has ended; follow them to the last frame.
        const sizes = new ResizeObserver(draw);
        rows.forEach((r) => sizes.observe(r));

        api.current.show = (i: number) => {
          const prev = activeRef.current;
          if (i === prev) return;
          const down = i > prev;
          activeRef.current = i;
          setActive(i);
          place(i);
          const layer = layers[i];
          gsap.set(layer, { zIndex: ++z, clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" });
          gsap.to(layer, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "expo.out", overwrite: true });
          gsap.fromTo(layer.querySelector(".photo__in"), { scale: 1.14 }, { scale: 1, duration: 1.2, ease: "expo.out", overwrite: true });
          caps.forEach((c, k) =>
            gsap.to(
              c,
              k === i
                ? { startAt: { y: 10 }, autoAlpha: 1, y: 0, duration: 0.5, delay: 0.08, ease: "expo.out", overwrite: true }
                : { autoAlpha: 0, duration: 0.18, ease: "power2.out", overwrite: true },
            ),
          );
          gsap.fromTo(q(".svc__block"), { y: down ? 14 : -14 }, { y: 0, duration: 0.9, ease: "expo.out", overwrite: true });
        };

        const onRefresh = () => place(activeRef.current, true);
        ScrollTrigger.addEventListener("refresh", onRefresh);
        return () => {
          sizes.disconnect();
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          api.current.show = () => {};
        };
      });
    },
    { scope: root },
  );

  const select = (i: number) => {
    api.current.show(i);
    if (activeRef.current !== i) {
      // no stage (reduced motion): keep the state in step anyway
      activeRef.current = i;
      setActive(i);
    }
  };

  return (
    <section className="svc" id="services" ref={root}>
      <div className="svc__stage">
        <div className="svc__side">
          <BrandLabel index="01">{s.eyebrow}</BrandLabel>
          <Lines lines={s.lines} className="h2 svc__title" />

          <div className="svc__list">
            <span className="svc__bar" aria-hidden />
            <ol>
              {s.items.map((it, i) => (
                <li key={it.name} data-reveal="start">
                  <a
                    className="svc__row"
                    href={serviceHref(i)}
                    aria-current={active === i ? "true" : undefined}
                    onPointerEnter={(e) => e.pointerType === "mouse" && select(i)}
                    onFocus={() => select(i)}
                    onClick={stayPut}
                  >
                    {it.name}
                  </a>
                </li>
              ))}
            </ol>
          </div>

          <div className="svc__foot">
            {/* The description follows the service on screen */}
            <div className="svc__caps" aria-live="polite">
              {s.items.map((it, i) => (
                <p className="svc__cap" key={it.name} aria-hidden={active !== i}>
                  {it.text}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="svc__media">
          {/* A 3:4 portrait; a turquoise block behind its top corner and a thin
              green frame laid over it, offset toward the list and down. */}
          <div className="svc__pic">
            <span className="svc__dots" aria-hidden />
            <span className="svc__block" aria-hidden />
            <div className="svc__frame" data-wipe="">
              {s.items.map((it, i) => (
                <div className="svc__layer" key={it.name}>
                <Photo src={SERVICE_IMAGES[i]} alt={it.name} sizes="(max-width: 900px) 100vw, 40vw" />
                </div>
              ))}
            </div>
            <span className="svc__outline" aria-hidden data-reveal="start" />
          </div>
        </div>
      </div>

      {/* Small screens and reduced motion: one card per service. On an upright phone each slides over the one before (globals.css). */}
      <div className="svc__cards">
        <BrandLabel index="01">{s.eyebrow}</BrandLabel>
        <Lines lines={s.lines} className="h2 svc__title" />
        <p className="svc__intro" data-reveal="">
          {s.intro}
        </p>
        {s.items.map((it, i) => (
          <article className="svc__card" key={it.name} data-reveal="" style={{ "--i": i } as React.CSSProperties}>
            <div className="svc__card-media">
              <Photo src={SERVICE_IMAGES[i]} alt={it.name} sizes="100vw" />
            </div>
            <h3>
              {/* The whole card is the link (its ::after covers the card). */}
              <a className="svc__card-link" href={serviceHref(i)} onClick={stayPut}>
                {it.name}
              </a>
            </h3>
            <p>{it.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
