"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP, PHONE } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { SHOW_ACHIEVEMENTS } from "@/lib/content";
import { HOME_ACHIEVEMENT_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Photo } from "./ui";

/**
 * Latest achievements as a full-screen story banner. Each scroll brings the next
 * one: its photo wipes up over the last one and its headline rolls into the
 * box with its own "Read more" button. The box is the brand's edge box — fixed
 * to the side of the screen, with the side strip on its leading edge — and the
 * rail of hairlines shows the position, as in the hero.
 */
export default function Achievements() {
  const { t, href, scrollTo } = useSite();
  const page = SHOW_ACHIEVEMENTS ? href("/achievements") : "#";
  const a = t.achievements;
  const n = a.items.length;
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      // The same stage on a desktop and on a phone; only its layout differs (globals.css).
      mm.add(`${MOTION_OK} and ${DESKTOP}, ${MOTION_OK} and ${PHONE}`, () => {
        const q = gsap.utils.selector(root);
        const slides = q<HTMLElement>(".story__slide");
        const texts = q<HTMLElement>(".story__text");
        const fills = q<HTMLElement>(".story__tick-fill");
        let z = 1;
        gsap.set(slides.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(texts.slice(1), { autoAlpha: 0 });
        gsap.set(fills, { "--filled": (i: number) => (i === 0 ? 1 : 0) });

        const show = (i: number, prev: number) => {
          const down = i > prev;
          setActive(i);
          const slide = slides[i];
          gsap.set(slide, { zIndex: ++z, clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" });
          gsap.to(slide, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.15, ease: "expo.inOut", overwrite: true });
          gsap.fromTo(slide.querySelector(".photo__in"), { scale: 1.2 }, { scale: 1, duration: 1.7, ease: "expo.out", overwrite: true });
          gsap.to(slides[prev].querySelector(".photo__in"), { scale: 1.08, duration: 1.15, ease: "power2.in", overwrite: true });
          texts.forEach((el, k) => {
            const lines = el.querySelectorAll(".mask__in, .story__tagline, .story__read");
            if (k === i) {
              gsap.set(el, { autoAlpha: 1 });
              gsap.fromTo(lines, { yPercent: down ? 110 : -110, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, delay: 0.35, ease: "expo.out", stagger: 0.07, overwrite: true });
            } else if (k === prev) {
              gsap.to(lines, { yPercent: down ? -110 : 110, autoAlpha: 0, duration: 0.4, ease: "power3.in", stagger: 0.03, overwrite: true });
              gsap.set(el, { autoAlpha: 0, delay: 0.45 });
            } else gsap.set(el, { autoAlpha: 0 });
          });
          fills.forEach((f, k) => gsap.to(f, { "--filled": k <= i ? 1 : 0, duration: 0.8, ease: "expo.out", overwrite: true }));
        };

        // The banner opens from its leading edge as it comes into view.
        gsap.from(q(".story__box"), {
          xPercent: document.documentElement.dir === "rtl" ? -105 : 105,
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: q(".story__stage")[0], start: "top 55%", toggleActions: "play none none reverse" },
        });

        st.current = createSteps({ trigger: q(".story__stage")[0], steps: n, stepVh: 60, hold: matchMedia(PHONE).matches ? 0.3 : 0, onStep: show, scrollTo });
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
    <section className="story" id="achievements" ref={root}>
      <div className="story__stage">
        {a.items.map((it, i) => (
          <div className="story__slide" key={it.title} data-active={active === i} style={{ "--at": HOME_ACHIEVEMENT_IMAGES[i].at } as React.CSSProperties}>
            <Photo src={HOME_ACHIEVEMENT_IMAGES[i].src} alt="" sizes="100vw" />
          </div>
        ))}
        <div className="story__shade" aria-hidden />

        <nav className="story__rail" aria-label={a.eyebrow}>
          {a.items.map((it, i) => (
            <button
              key={it.title}
              type="button"
              className="story__tick"
              aria-label={it.title}
              aria-current={active === i ? "step" : undefined}
              onClick={() => jump(i)}
            >
              <span className="story__tick-fill" />
            </button>
          ))}
        </nav>

        <div className="story__box">
          <div className="story__top">
            <BrandLabel as="h2" index="04" reveal={false}>
              {a.eyebrow}
            </BrandLabel>
          </div>

          <div className="story__texts">
            {a.items.map((it, i) => (
              <article className="story__text" key={it.title} data-active={active === i} aria-hidden={active !== i}>
                <p className="story__tagline">
                  <span>{it.year}</span>
                </p>
                <h3 className="story__title">
                  <span className="mask">
                    <span className="mask__in">{it.title}</span>
                  </span>
                </h3>
                <Cta
                  href={page}
                  reveal="none"
                  className="story__read"
                  tabIndex={active === i ? 0 : -1}
                  aria-label={`${a.more}: ${it.title}`}
                >
                  {a.more}
                </Cta>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
