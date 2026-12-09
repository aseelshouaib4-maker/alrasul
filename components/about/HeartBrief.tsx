"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { BCI_URL } from "@/lib/content";
import { ABOUT_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { fmt } from "../motion";
import { BrandLabel, Cta, Photo } from "../ui";
import { Banner, pad, SecHead, useAbout } from "./parts";

/**
 * The center in brief, one space at a time. On wide screens the photo stays in
 * view in its thin frame (CSS sticky: the page is never held) while the spaces
 * pass beside it; as each one reaches the middle of the screen its own photo
 * comes up over the last, out of a soft dim, and the hairline in the frame's
 * cut corner fills a little further. Small screens: each space with its photo.
 */
function Center() {
  const c = useAbout().heart.center;
  const imgs = ABOUT_IMAGES.heart.center;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const n = c.items.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        const el = root.current!;
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const t = (sec: number) => (reduce ? 0 : sec);
        const shots = gsap.utils.toArray<HTMLElement>(".hc__shot", el);
        const fill = el.querySelector<HTMLElement>(".hc__fill")!;
        let shown = 0;
        let z = 1;
        gsap.set(shots, { autoAlpha: (i: number) => (i === 0 ? 1 : 0) });
        gsap.set(fill, { scaleX: 1 / n });

        const show = (i: number) => {
          if (i === shown) return;
          shown = i;
          setActive(i);
          gsap.to(fill, { scaleX: (i + 1) / n, duration: t(0.9), ease: "expo.out", overwrite: true });
          gsap.set(shots[i], { zIndex: ++z });
          gsap.fromTo(shots[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: t(0.8), ease: "power2.out", overwrite: true });
          gsap.fromTo(
            shots[i].querySelector(".photo__in"),
            { scale: 1.1, filter: "brightness(0.5)" },
            { scale: 1, filter: "brightness(1)", duration: t(1.5), ease: "expo.out", overwrite: true },
          );
        };
        const triggers = gsap.utils.toArray<HTMLElement>(".hc__item", el).map((item, i) =>
          ScrollTrigger.create({ trigger: item, start: "top 55%", end: "bottom 55%", onToggle: (self) => self.isActive && show(i) }),
        );
        return () => triggers.forEach((tr) => tr.kill());
      });
    },
    { scope: root },
  );

  return (
    <section className="hc sec" ref={root}>
      <SecHead label={c.eyebrow} lines={c.lines} tone="red" />
      <div className="hc__grid">
        <div className="hc__media" aria-hidden>
          <div className="hc__sticky">
            <span className="hc__frame" />
            <div className="hc__photos">
              {imgs.map((src) => (
                <div className="hc__shot" key={src}>
                  <Photo src={src} sizes="44vw" />
                </div>
              ))}
            </div>
            <span className="hc__notch">
              <span className="hc__track">
                <span className="hc__fill" />
              </span>
            </span>
          </div>
        </div>
        <ol className="hc__list">
          {c.items.map((it, i) => (
            <li className="hc__item" key={it.name} data-active={active === i || undefined}>
              <div className="hc__thumb" aria-hidden>
                <Photo src={imgs[i]} sizes="92vw" />
              </div>
              <span className="hc__idx">{pad(i + 1)}</span>
              <h3 className="hc__name" data-blur="">
                {it.name}
              </h3>
              <p className="hc__text" data-reveal="">
                {it.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The arrow between two steps: a red hairline and its head. Decorative. */
function Arrow({ down }: { down?: boolean }) {
  return (
    <span className={down ? "jr__down" : "jr__arrow"} aria-hidden>
      <span className="jr__shaft" />
      <svg className="jr__tip" viewBox="0 0 10 14">
        <path d="M1.5 1.5 L8 7 L1.5 12.5" />
      </svg>
    </span>
  );
}

/**
 * The journey in five steps, read in a row. Once in view, each step comes in
 * (number, name, line), then the arrow draws out towards the next one, and so
 * on to the last. On small screens the row turns into a column and the arrows
 * point down.
 */
function Journey() {
  const j = useAbout().heart.journey;
  const root = useRef<HTMLElement>(null);
  const last = j.steps.length - 1;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION_OK, wide: DESKTOP }, (ctx) => {
        if (!ctx.conditions!.motion) return;
        const wide = ctx.conditions!.wide;
        const back = document.documentElement.dir === "rtl" ? 8 : -8;
        const tl = gsap.timeline({ scrollTrigger: { trigger: ".jr__list", start: "top 78%", once: true } });
        gsap.utils.toArray<HTMLElement>(".jr__step", root.current).forEach((step, i) => {
          tl.from(step.querySelectorAll(".jr__num, .jr__name, .jr__text"), { autoAlpha: 0, y: 22, duration: 0.7, ease: "expo.out", stagger: 0.08 }, i === 0 ? 0 : ">-0.1");
          const arrow = step.querySelector(wide ? ".jr__arrow" : ".jr__down");
          if (!arrow) return;
          tl.from(arrow.querySelector(".jr__shaft"), { [wide ? "scaleX" : "scaleY"]: 0, duration: 0.55, ease: "power2.inOut" }, ">-0.25").from(
            arrow.querySelector(".jr__tip"),
            { autoAlpha: 0, [wide ? "x" : "y"]: wide ? back : -8, duration: 0.35, ease: "power2.out" },
            ">-0.12",
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="jr sec" ref={root}>
      <SecHead label={j.eyebrow} lines={j.lines} tone="red" />
      <ol className="jr__list">
        {j.steps.map((s, i) => (
          <li className="jr__step" key={s.name}>
            <div className="jr__top">
              <span className="jr__num">{pad(i + 1)}</span>
              {i < last && <Arrow />}
            </div>
            <h3 className="jr__name">{s.name}</h3>
            <p className="jr__text">{s.text}</p>
            {i < last && <Arrow down />}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The year in figures, on the Heart Center's ink ground with the yellow bars it uses on the homepage. */
function Stats() {
  const { t } = useSite();
  const a = useAbout();
  const h = t.heart;
  return (
    <section className="hs">
      <div className="hs__photo" data-parallax="" aria-hidden>
        <Photo src={ABOUT_IMAGES.heart.stats} sizes="100vw" />
      </div>
      <div className="hs__in">
        <BrandLabel tone="red">{a.heart.stats.eyebrow}</BrandLabel>
        <ul className="hs__list">
          {h.stats.map((s, i) => (
            <li className="hs__row" key={s.label} data-reveal="">
              <span className="hs__num">
                <span aria-hidden data-count="" data-to={s.value} data-delay={i * 0.1}>
                  {fmt(s.value)}
                </span>
                <span className="sr-only">{fmt(s.value)}</span>
              </span>
              <span className="hs__label">
                {s.label} <span>{h.per}</span>
              </span>
            </li>
          ))}
        </ul>
        <Cta href={BCI_URL} tone="light" target="_blank" rel="noopener noreferrer" aria-label={`${a.heart.cta} ${a.common.newTab}`}>
          {a.heart.cta}
        </Cta>
      </div>
    </section>
  );
}

export default function HeartBrief() {
  const h = useAbout().heart;
  return (
    <>
      <Banner index={3} lines={h.title} lead={h.lead} tone="red" />
      <Center />
      <Journey />
      <Stats />
    </>
  );
}
