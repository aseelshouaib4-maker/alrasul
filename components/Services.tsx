"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { SERVICE_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Photo } from "./ui";

/**
 * Featured services. On desktop the stage holds while each scroll triggers the
 * next service: the brand bar slides to its name, the photo wipes over the last
 * one and the description changes, each on its own clock.
 */
export default function Services() {
  const { t, scrollTo } = useSite();
  const s = t.services;
  const n = s.items.length;
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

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

        gsap.set(layers.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(caps.slice(1), { autoAlpha: 0, y: 14 });
        const place = (i: number, instant = false) =>
          gsap.to(bar, { y: rows[i].offsetTop, height: rows[i].offsetHeight, duration: instant ? 0 : 0.7, ease: "expo.out", overwrite: true });
        place(0, true);

        const show = (i: number, prev: number) => {
          const down = i > prev;
          setActive(i);
          place(i);
          const layer = layers[i];
          gsap.set(layer, { zIndex: ++z, clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" });
          gsap.to(layer, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "expo.inOut", overwrite: true });
          gsap.fromTo(layer.querySelector(".photo__in"), { scale: 1.22 }, { scale: 1, duration: 1.5, ease: "expo.out", overwrite: true });
          caps.forEach((c, k) =>
            gsap.to(
              c,
              k === i
                ? { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.25, ease: "expo.out", overwrite: true }
                : { autoAlpha: 0, y: -10, duration: 0.25, ease: "power2.in", overwrite: true },
            ),
          );
          gsap.fromTo(q(".svc__block"), { y: down ? 18 : -18 }, { y: 0, duration: 1.2, ease: "expo.out", overwrite: true });
        };

        st.current = createSteps({ trigger: q(".svc__stage")[0], steps: n, onStep: show, scrollTo });
        const onResize = () => place(st.current ? Math.round(st.current.progress * (n - 1)) : 0, true);
        ScrollTrigger.addEventListener("refresh", onResize);
        return () => {
          ScrollTrigger.removeEventListener("refresh", onResize);
          st.current = null;
        };
      });
    },
    { scope: root },
  );

  const jump = (i: number) => {
    const trigger = st.current;
    if (trigger) scrollTo(trigger.start + ((trigger.end - trigger.start) * i) / (n - 1));
  };

  return (
    <section className="svc" id="services" ref={root}>
      <div className="svc__stage">
        <div className="svc__side">
          <BrandLabel as="h2">{s.eyebrow}</BrandLabel>

          <div className="svc__list">
            <span className="svc__bar" aria-hidden />
            <ol>
              {s.items.map((it, i) => (
                <li key={it.name}>
                  <button type="button" className="svc__row" aria-current={active === i ? "true" : undefined} onClick={() => jump(i)}>
                    {it.name}
                  </button>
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
            <Cta href="#" aria-label={`${s.cta}: ${s.items[active].name}`}>
              {s.cta}
            </Cta>
          </div>
        </div>

        <div className="svc__media">
          <span className="svc__dots" aria-hidden />
          <span className="svc__block" aria-hidden />
          <div className="svc__frame">
            {s.items.map((it, i) => (
              <div className="svc__layer" key={it.name}>
                <Photo src={SERVICE_IMAGES[i]} alt={it.name} sizes="(max-width: 900px) 100vw, 50vw" />
                <span className="chip svc__tag">{it.tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Small screens and reduced motion: one card per service */}
      <div className="svc__cards">
        <BrandLabel as="h2">{s.eyebrow}</BrandLabel>
        <p className="svc__intro" data-reveal="">
          {s.intro}
        </p>
        {s.items.map((it, i) => (
          <article className="svc__card" key={it.name} data-reveal="">
            <div className="svc__card-media">
              <Photo src={SERVICE_IMAGES[i]} alt={it.name} sizes="100vw" />
              <span className="chip svc__tag">{it.tag}</span>
            </div>
            <h3>{it.name}</h3>
            <p>{it.text}</p>
            <a href="#" className="tlink">
              {s.cta}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
