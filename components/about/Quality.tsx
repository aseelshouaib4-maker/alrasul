"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP, ScrollTrigger, DESKTOP, MOTION_OK } from "@/lib/gsap";
import { ABOUT_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Icon, type IconName } from "../icons";
import { Cta, Photo } from "../ui";
import { pad, SecHead, useAbout } from "./parts";
import { HelpArt } from "./helpArt";
import { startAt } from "../frames";

/**
 * 06 · Quality & patient safety opens on its numbered header and the six
 * safety goals as a deck of cards. Each card sticks just under the
 * header (CSS sticky: the page is never held) and the next one slides over
 * it; as a card arrives, the ones beneath step back (smaller, dimmer), so
 * the goals already passed stay visible as a stack. The step-back is a
 * triggered tween on arrival, never tied to the scrollbar (L-006).
 * Small screens: the cards one after another, without the stack.
 */
function Goals() {
  const a = useAbout();
  const q = a.quality;
  const g = q.goals;
  const photos = ABOUT_IMAGES.quality;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ wide: DESKTOP, motion: MOTION_OK }, (ctx) => {
        const { wide, motion } = ctx.conditions as { wide: boolean; motion: boolean };
        const items = gsap.utils.toArray<HTMLElement>(".sg__item", root.current);
        const cards = items.map((el) => el.querySelector<HTMLElement>(".sg__card")!);
        const dims = items.map((el) => el.querySelector<HTMLElement>(".sg__dim")!);

        // A card's own arrival: its photo opens from the foot, its words rise.
        if (motion) {
          items.forEach((el) => {
            gsap
              .timeline({ scrollTrigger: { trigger: el, start: startAt(82), toggleActions: "play none none reverse" } })
              .from(el.querySelector(".sg__ph"), { clipPath: "inset(100% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut" })
              .from(el.querySelector(".sg__ph .photo__in"), { scale: 1.25, duration: 1.6, ease: "expo.out" }, 0.2)
              .from(el.querySelectorAll(".sg__idx, .sg__name, .sg__text"), { autoAlpha: 0, y: 26, duration: 1, ease: "expo.out", stagger: 0.09 }, 0.25);
          });
        }
        if (!wide) return;

        // The stack: when card k arrives, every card under it steps back by its depth.
        const depth = (k: number) =>
          cards.forEach((c, j) => {
            const d = Math.max(0, k - j);
            const to = { scale: 1 - d * 0.045, duration: motion ? 0.8 : 0, ease: "expo.out", overwrite: "auto" as const };
            gsap.to(c, to);
            gsap.to(dims[j], { opacity: Math.min(0.6, d * 0.22), duration: motion ? 0.8 : 0, ease: "power2.out", overwrite: "auto" });
          });
        items.forEach((el, i) => {
          if (i === 0) return;
          ScrollTrigger.create({
            trigger: el,
            start: "top 62%",
            onEnter: () => depth(i),
            onLeaveBack: () => depth(i - 1),
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="sg sec" id="quality" ref={root}>
      <SecHead index="06" label={a.chapters[5].title} lines={g.lines} lead={q.lead} />
      <ol className="sg__deck" style={{ "--n": g.items.length } as CSSProperties}>
        {g.items.map((it, i) => (
          <li className="sg__item" key={it.name} style={{ "--i": i } as CSSProperties}>
            <article className="sg__card">
              <div className="sg__body">
                <span className="sg__idx">{pad(i + 1)}</span>
                <h3 className="sg__name">{it.name}</h3>
                <p className="sg__text">{it.text}</p>
              </div>
              <div className="sg__ph" aria-hidden>
                <Photo src={photos[i % photos.length]} sizes="(min-width: 900px) 45vw, 100vw" />
              </div>
              <span className="sg__dim" aria-hidden />
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The title and its button beside four tinted cards with line drawings. `false` brings back the previous row of four white cards. */
const BESIDE: boolean = true;

/** The patient's part: four short habits, each on the brand's information card (white), and one way to tell us. */
function Help() {
  const { href } = useSite();
  const h = useAbout().quality.help;
  return (
    <section className={BESIDE ? "help help--beside sec" : "help sec"} id={SHOW_GOALS ? undefined : "quality"}>
      <SecHead label={h.eyebrow} lines={h.lines}>
        <Cta href={href("#contact")}>{h.cta}</Cta>
      </SecHead>
      <ul className="help__list">
        {h.items.map((it) => (
          <li className="help__card" key={it.name} data-reveal="">
            {BESIDE ? <HelpArt name={it.icon} className="help__art" /> : <Icon name={it.icon as IconName} size={34} stroke={1.25} className="help__ico" />}
            <h3 className="help__name">{it.name}</h3>
            <p className="help__text">{it.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "Six goals we check daily" was taken off the page (2026-12-26). `true` brings it back. */
const SHOW_GOALS: boolean = false;

/** Quality & patient safety: the patient's own part. */
export default function Quality() {
  return (
    <>
      {SHOW_GOALS && <Goals />}
      <Help />
    </>
  );
}
