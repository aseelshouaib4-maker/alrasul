"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { NEWS_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Photo } from "./ui";

/**
 * Latest news as a full-screen story banner. Each scroll brings the next
 * story: its photo wipes up over the last one and its headline rolls into the
 * box. The box is the brand's edge box — fixed to the side of the screen, with
 * the side strip on its leading edge — and the rail of hairlines shows the
 * position, as in the hero.
 */
export default function News() {
  const { t, scrollTo } = useSite();
  const nw = t.news;
  const n = nw.items.length;
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const q = gsap.utils.selector(root);
        const slides = q<HTMLElement>(".news__slide");
        const texts = q<HTMLElement>(".news__text");
        const fills = q<HTMLElement>(".news__tick-fill");
        let z = 1;
        gsap.set(slides.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(texts.slice(1), { autoAlpha: 0 });
        gsap.set(fills, { scaleY: (i: number) => (i === 0 ? 1 : 0) });

        const show = (i: number, prev: number) => {
          const down = i > prev;
          setActive(i);
          const slide = slides[i];
          gsap.set(slide, { zIndex: ++z, clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" });
          gsap.to(slide, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.15, ease: "expo.inOut", overwrite: true });
          gsap.fromTo(slide.querySelector(".photo__in"), { scale: 1.2 }, { scale: 1, duration: 1.7, ease: "expo.out", overwrite: true });
          gsap.to(slides[prev].querySelector(".photo__in"), { scale: 1.08, duration: 1.15, ease: "power2.in", overwrite: true });
          texts.forEach((el, k) => {
            const lines = el.querySelectorAll(".mask__in, .news__tagline, .news__read");
            if (k === i) {
              gsap.set(el, { autoAlpha: 1 });
              gsap.fromTo(lines, { yPercent: down ? 110 : -110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, delay: 0.35, ease: "expo.out", stagger: 0.07, overwrite: true });
            } else if (k === prev) {
              gsap.to(lines, { yPercent: down ? -110 : 110, autoAlpha: 0, duration: 0.4, ease: "power3.in", stagger: 0.03, overwrite: true });
              gsap.set(el, { autoAlpha: 0, delay: 0.45 });
            } else gsap.set(el, { autoAlpha: 0 });
          });
          fills.forEach((f, k) => gsap.to(f, { scaleY: k <= i ? 1 : 0, duration: 0.8, ease: "expo.out", overwrite: true }));
        };

        // The banner opens from its leading edge as it comes into view.
        gsap.from(q(".news__box"), {
          xPercent: document.documentElement.dir === "rtl" ? -105 : 105,
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: q(".news__stage")[0], start: "top 55%", once: true },
        });

        st.current = createSteps({ trigger: q(".news__stage")[0], steps: n, stepVh: 60, onStep: show, scrollTo });
        return () => {
          st.current = null;
        };
      });
    },
    { scope: root },
  );

  // Rail: jump to a story. Without the pinned stage (small screens) it simply switches.
  const jump = (i: number) => {
    const trigger = st.current;
    if (trigger) scrollTo(trigger.start + ((trigger.end - trigger.start) * i) / (n - 1));
    else setActive(i);
  };

  return (
    <section className="news" id="news" ref={root}>
      <div className="news__stage">
        {nw.items.map((it, i) => (
          <div className="news__slide" key={it.title} data-active={active === i}>
            <Photo src={NEWS_IMAGES[i]} alt="" sizes="100vw" />
          </div>
        ))}
        <div className="news__shade" aria-hidden />

        <nav className="news__rail" aria-label={nw.eyebrow}>
          {nw.items.map((it, i) => (
            <button
              key={it.title}
              type="button"
              className="news__tick"
              aria-label={it.title}
              aria-current={active === i ? "step" : undefined}
              onClick={() => jump(i)}
            >
              <span className="news__tick-fill" />
            </button>
          ))}
        </nav>

        <div className="news__box">
          <div className="news__top">
            <BrandLabel as="h2" index="05" reveal={false}>
              {nw.eyebrow}
            </BrandLabel>
            <span className="news__count" aria-hidden>
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </div>

          <div className="news__texts">
            {nw.items.map((it, i) => (
              <article className="news__text" key={it.title} data-active={active === i} aria-hidden={active !== i}>
                <p className="news__tagline">
                  <span className="chip">{it.tag}</span>
                  <span>{it.date}</span>
                </p>
                <h3 className="news__title">
                  <span className="mask">
                    <span className="mask__in">{it.title}</span>
                  </span>
                </h3>
                <a href="#" className="tlink news__read" tabIndex={active === i ? 0 : -1}>
                  {t.common.read}
                </a>
              </article>
            ))}
          </div>

          <Cta href="#" reveal="none">
            {nw.all}
          </Cta>
        </div>
      </div>
    </section>
  );
}
