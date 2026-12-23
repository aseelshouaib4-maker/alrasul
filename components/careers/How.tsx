"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { careersDictionaries } from "@/lib/careers";
import { useSite } from "../SiteContext";
import { Cta } from "../ui";
import { SecHead, pad } from "../about/parts";

/** 03 · How it works: four tall columns, each a step with its number large at the foot. They stand up one after another as the section arrives. */
export function How() {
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
