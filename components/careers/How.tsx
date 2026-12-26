"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { careersDictionaries } from "@/lib/careers";
import { useSite } from "../SiteContext";
import { Cta } from "../ui";
import { SecHead, pad } from "../about/parts";

/** The steps as a staircase, the title over the low ones (client, 2026-12-26). `false` brings back the four equal columns. */
const STAIRS: boolean = true;

export function How() {
  return STAIRS ? <Stairs /> : <Columns />;
}

/** 03 · How it works: four steps set side by side, each a step taller and deeper in colour than the one before. They stand up one after another as the section arrives. */
function Stairs() {
  const { locale, ready } = useSite();
  const t = careersDictionaries[locale].how;
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: ".stair__steps", start: "top 70%", toggleActions: "play none none reverse" } })
          .from(".stair__step", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", stagger: 0.14 })
          .from(".stair__n > span", { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.14 }, 0.65)
          .from(".stair__txt", { y: 24, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.14 }, 0.75);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec how" id="how">
      <div className="stair" ref={root}>
        <SecHead index="03" label={t.label} lines={t.stairLines} />
        <ol className="stair__steps">
          {t.steps.map((s, i) => (
            <li className="stair__step" key={s.title} style={{ "--i": i } as React.CSSProperties}>
              <span className="stair__n" aria-hidden>
                <span>{pad(i + 1)}</span>
              </span>
              <div className="stair__txt">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                {i === 0 && (
                  <Cta href={`/${locale}/careers/apply`} reveal="none">
                    {t.go}
                  </Cta>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** The previous design: four tall columns, each a step with its number large at the foot. They stand up one after another as the section arrives. */
function Columns() {
  const { locale, ready } = useSite();
  const t = careersDictionaries[locale].how;
  const root = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 78%", toggleActions: "play none none reverse" } })
          .from(".how__card", { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", stagger: 0.12 })
          .from(".how__n > span", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.12 }, 0.6)
          .from(".how__card > div", { y: 28, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.12 }, 0.7);
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec how" id="how">
      <SecHead index="03" label={t.label} lines={t.lines}>
        <Cta href={`/${locale}/careers/apply`}>{t.go}</Cta>
      </SecHead>
      <ol className="how__grid" ref={root}>
        {t.steps.map((s, i) => (
          <li className="how__card" key={s.title}>
            <div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
            <span className="how__n" aria-hidden>
              <span>{pad(i + 1)}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
