"use client";

import { Fragment, useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { ABOUT_IMAGES } from "@/lib/testImages";
import { fmt } from "../motion";
import { BrandLabel, Photo } from "../ui";
import { pad, SecHead, useAbout } from "./parts";

/** A figure that counts up once. Screen readers get the final figure, never the count. */
type FigureProps = { value: number; prefix?: string; suffix?: string; label: string; delay?: number; start?: string };

export function Figure({ value, prefix = "", suffix = "", label, delay = 0, start }: FigureProps) {
  return (
    <>
      <p className="fig__num">
        <span aria-hidden>
          {prefix && <span className="fig__affix">{prefix}</span>}
          <span data-count="" data-to={value} data-delay={delay} data-start={start}>
            {fmt(value)}
          </span>
          {suffix && <span className="fig__affix">{suffix}</span>}
        </span>
        <span className="sr-only">
          {prefix}
          {fmt(value)}
          {suffix}
        </span>
      </p>
      <p className="fig__label">{label}</p>
    </>
  );
}

/** 03 · RAH in numbers opens at a glance: two photos float at different depths beside its header and a staggered field of six figures. */
function Glance() {
  const a = useAbout();
  const n = a.numbers;
  const [big, small] = ABOUT_IMAGES.numbers.glance;
  return (
    <section className="gl sec" id="numbers" data-lean-area="">
      <div className="gl__media" aria-hidden>
        <div className="gl__big" data-depth="0.2">
          <div className="gl__photo" data-wipe="" data-parallax="">
            <Photo src={big} sizes="(max-width: 900px) 80vw, 34vw" />
          </div>
        </div>
        <div className="gl__small" data-depth="0.9">
          <div className="gl__photo" data-parallax="">
            <Photo src={small} sizes="(max-width: 900px) 50vw, 18vw" />
          </div>
        </div>
        <span className="gfx__dots gl__dots" data-depth="1.3">
          <span data-lean="1.2" />
        </span>
      </div>
      <div className="gl__main">
        <SecHead index="03" label={a.chapters[2].title} lines={n.title} lead={n.lead} />
        <ul className="gl__figs">
          {n.glance.items.map((f, i) => (
            <li className="gl__fig" key={f.label} data-reveal="">
              <Figure {...f} delay={(i % 2) * 0.12} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Degrees between two figures on the dial. */
const STEP = 22;

/**
 * A year, on a dial. The ring stays in view (CSS sticky, the page is never
 * held) while the visitor scrolls; each time a step passes the middle of the
 * screen the ring turns one notch and brings the next figure round. The big
 * figure counts from the last value to the new one, and its label and line
 * change. Each turn is set off by the scroll and plays at its own speed (L-006).
 * Small screens: the five figures as a list. Screen readers get the list on
 * every screen; the dial itself is decoration.
 */
function Dial() {
  const y = useAbout().numbers.year;
  const root = useRef<HTMLElement>(null);
  const n = y.items.length;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(DESKTOP, () => {
        const el = root.current!;
        const s = document.documentElement.dir === "rtl" ? -1 : 1;
        const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const t = (sec: number) => (reduce ? 0 : sec);
        const orbit = el.querySelector<HTMLElement>(".dial__orbit")!;
        const labs = gsap.utils.toArray<HTMLElement>(".dial__lab", el);
        const dots = gsap.utils.toArray<HTMLElement>(".dial__dot", el);
        const copies = gsap.utils.toArray<HTMLElement>(".dial__copy", el);
        const num = el.querySelector<HTMLElement>(".dial__val")!;
        const val = { v: y.items[0].value };
        let shown = -1;

        const show = (i: number) => {
          if (i === shown) return;
          const prev = shown;
          shown = i;
          const down = i > prev ? 1 : -1;

          gsap.to(orbit, { rotation: -i * STEP * s, duration: t(1.2), ease: "expo.out", overwrite: true });
          labs.forEach((l, k) => gsap.to(l, { autoAlpha: k === i ? 0 : Math.max(0, 0.6 - Math.abs(k - i) * 0.22), duration: t(0.6), overwrite: true }));
          dots.forEach((d, k) => d.toggleAttribute("data-active", k === i));

          gsap.to(val, { v: y.items[i].value, duration: t(1.1), ease: "power3.out", overwrite: true, onUpdate: () => (num.textContent = fmt(val.v)) });

          if (prev < 0) {
            gsap.set(copies, { autoAlpha: (k: number) => (k === i ? 1 : 0) });
            return;
          }
          gsap.to(copies[prev], { autoAlpha: 0, y: -18 * down, filter: "blur(6px)", duration: t(0.35), ease: "power2.in", overwrite: true });
          gsap.fromTo(
            copies[i],
            { autoAlpha: 0, y: 22 * down, filter: "blur(8px)" },
            { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: t(0.8), delay: t(0.25), ease: "expo.out", overwrite: true },
          );
        };

        show(0);
        const triggers = gsap.utils.toArray<HTMLElement>(".dial__step", el).map((step, i) =>
          ScrollTrigger.create({ trigger: step, start: "top 50%", end: "bottom 50%", onToggle: (self) => self.isActive && show(i) }),
        );
        return () => triggers.forEach((tr) => tr.kill());
      });
    },
    { scope: root },
  );

  return (
    <section className="dial" ref={root} style={{ "--n": n } as React.CSSProperties}>
      <div className="dial__head">
        <SecHead label={y.eyebrow} lines={y.lines}>
          <p className="dial__note" data-reveal="">
            {y.note}
          </p>
        </SecHead>
      </div>

      <div className="dial__track" aria-hidden>
        <div className="dial__stage">
          <div className="dial__ring">
            <div className="dial__orbit">
              {y.items.map((it, i) => (
                <Fragment key={it.label}>
                  <span className="dial__dot" style={{ "--i": i } as React.CSSProperties} />
                  <span className="dial__lab" style={{ "--i": i } as React.CSSProperties}>
                    {pad(i + 1)}
                  </span>
                </Fragment>
              ))}
            </div>
          </div>
          <div className="dial__readout">
            <p className="dial__num">
              <span className="dial__val" dir="ltr">
                {fmt(y.items[0].value)}
              </span>
            </p>
            <div className="dial__copies">
              {y.items.map((it) => (
                <div className="dial__copy" key={it.label}>
                  <p className="dial__label">{it.label}</p>
                  <p className="dial__text">{it.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <ol className="dial__steps">
          {y.items.map((it) => (
            <li className="dial__step" key={it.label} />
          ))}
        </ol>
      </div>

      <ol className="dial__list">
        {y.items.map((it) => (
          <li className="dial__row" key={it.label}>
            <span className="dial__row-num" dir="ltr">
              {fmt(it.value)}
            </span>
            <span className="dial__row-label">{it.label}</span>
            <span className="dial__row-text">{it.text}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The three figures on one white band across the foot of the photo. `false` brings back the previous three white boxes. */
const BAND: boolean = true;

/**
 * The people behind the numbers: a team photograph that opens out to the full
 * width of the screen, the title coming into focus word by word on the dark
 * veil, and the three figures on white cards rising one after the other.
 */
function People() {
  const p = useAbout().numbers.people;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 72%", toggleActions: "play none none reverse" } })
          .fromTo(".pv__frame", { clipPath: "inset(9% 7% 9% 7%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" })
          .from(".pv__zoom", { scale: 1.22, duration: 2.4, ease: "expo.out" }, 0)
          .from(".pv .bl", { autoAlpha: 0, y: 16, duration: 0.9, ease: "expo.out" }, 0.7)
          .from(".pv__w", { autoAlpha: 0, filter: "blur(14px)", yPercent: 30, duration: 1.3, ease: "expo.out", stagger: 0.07 }, 0.8)
          .from(".pv__text", { autoAlpha: 0, y: 18, duration: 1, ease: "expo.out" }, 1.1)
          .from(BAND ? ".pv__cards" : ".pv__card", { autoAlpha: 0, yPercent: 45, duration: 1.2, ease: "expo.out", stagger: 0.13 }, 1.15);
        gsap.fromTo(".pv__img", { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: root },
  );

  return (
    <section className={BAND ? "pv pv--band" : "pv"} ref={root}>
      <div className="pv__frame" aria-hidden>
        <div className="pv__img">
          <div className="pv__zoom">
            <Photo src={ABOUT_IMAGES.numbers.people} sizes="100vw" />
          </div>
        </div>
        <span className="pv__veil" />
      </div>
      <div className="pv__in">
        <div className="pv__main">
          <BrandLabel reveal={false}>{p.eyebrow}</BrandLabel>
          <h2 className="pv__title">
            {p.lines.map((line, i) => (
              <span className="pv__line" key={i}>
                {line.split(" ").map((w, k) => (
                  <Fragment key={k}>
                    {k > 0 && " "}
                    <span className="pv__w">{w}</span>
                  </Fragment>
                ))}
              </span>
            ))}
          </h2>
          <p className="pv__text">{p.text}</p>
        </div>
        <ul className="pv__cards">
          {p.items.map((f, i) => (
            <li className="pv__card" key={f.label}>
              <Figure value={f.value} label={f.label} delay={(BAND ? 0.7 : 1.3) + i * 0.13} start={BAND ? "top 99%" : undefined} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** 03 · RAH in numbers: the hospital at a glance, a year on the dial, and the people behind it. */
export default function Numbers() {
  return (
    <>
      <Glance />
      <Dial />
      <People />
    </>
  );
}
