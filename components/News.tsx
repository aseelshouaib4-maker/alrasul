"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Arrow, Visual } from "./ui";
import { NEWS_IMAGES } from "@/lib/testImages";

const TONES = ["deep", "teal", "deep", "teal"] as const;

/**
 * Latest news as a full-width story banner: scrolling swaps the image (wiping
 * up) and the headline in the glass box; the side rail shows the position.
 */
export default function News() {
  const { t, scrollTo } = useSite();
  const nw = t.news;
  const n = nw.items.length;
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const slides = gsap.utils.toArray<HTMLElement>(".story__slide");
        const texts = gsap.utils.toArray<HTMLElement>(".story__text");
        gsap.set(slides.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(texts.slice(1), { autoAlpha: 0, y: 24 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".story__stage",
            start: "top top",
            end: () => `+=${innerHeight * (n - 1) * 0.8}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.7 }, ease: "power2.inOut", delay: 0.08 },
            onUpdate: (self) => {
              const i = Math.round(self.progress * (n - 1));
              if (i !== activeRef.current) {
                activeRef.current = i;
                setActive(i);
              }
            },
          },
        });
        st.current = tl.scrollTrigger ?? null;

        slides.forEach((slide, i) => {
          if (i === 0) return;
          tl.to(slide, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power2.inOut" }, i - 1)
            .fromTo(slide.querySelector(".visual"), { scale: 1.18 }, { scale: 1, duration: 1 }, i - 1)
            .to(slides[i - 1].querySelector(".visual"), { scale: 1.08, duration: 1 }, i - 1)
            .to(texts[i - 1], { autoAlpha: 0, y: -24, duration: 0.25 }, i - 1 + 0.3)
            .to(texts[i], { autoAlpha: 1, y: 0, duration: 0.3 }, i - 1 + 0.42);
        });
        return () => {
          st.current = null;
        };
      });
    },
    { scope: root },
  );

  const jump = (i: number) => {
    const trigger = st.current;
    if (trigger) scrollTo(trigger.start + ((trigger.end - trigger.start) * i) / (n - 1));
    else setActive(i);
  };

  return (
    <section className="news story" id="news" ref={root}>
      <div className="story__stage">
        {nw.items.map((it, i) => (
          <div className="story__slide" key={it.title} data-active={active === i}>
            <Visual pattern={i + 2} tone={TONES[i % TONES.length]} label={`${t.common.photo} · ${it.tag}`} src={NEWS_IMAGES[i]} alt={it.title} />
          </div>
        ))}
        <div className="story__shade" aria-hidden />

        <nav className="story__rail" aria-label={nw.eyebrow}>
          {nw.items.map((it, i) => (
            <button
              key={it.title}
              className="story__tick"
              data-active={active === i}
              data-done={i < active}
              aria-label={it.title}
              aria-current={active === i ? "step" : undefined}
              onClick={() => jump(i)}
            >
              <span />
            </button>
          ))}
        </nav>

        <div className="story__box">
          <p className="story__meta">
            <span className="story__eyebrow">
              <span className="eyebrow__dot" />
              {nw.eyebrow}
            </span>
            <span className="story__count">
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </p>
          <div className="story__texts">
            {nw.items.map((it, i) => (
              <div className="story__text" key={it.title} data-active={active === i}>
                <p className="story__tagline">
                  <span className="tag">{it.tag}</span>
                  <span>{it.date}</span>
                </p>
                <h3 className="story__title">{it.title}</h3>
                <a href="#" className="link">
                  {t.common.read} <Arrow />
                </a>
              </div>
            ))}
          </div>
          <a href="#" className="story__all">
            {nw.all}
            <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}
