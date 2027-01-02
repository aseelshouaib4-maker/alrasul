"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { HERO_FOCUS, HERO_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { Photo } from "./ui";
import Booking from "./Booking";

/** Seconds each slide stays before the next one takes over. */
const SLIDE_S = 6.5;

/**
 * Hero slider, full screen and fixed together with the booking widget at its
 * foot: the page slides up over the whole screen, led by the hem
 * (components/Hem.tsx). It follows the brand's posters: a photo under a
 * dark veil, the message in white with the guide's thick turquoise bar along
 * the title, and a vertical strip on the far side. The strip is cut into one
 * hairline dash per slide and each dash fills while its slide is on screen.
 * Slides change on a timer, from the strip or a swipe — never from scrolling.
 * On phones the photo takes about 60% of the screen with the title and its link
 * only, the dashes lie in a row under them, and the widget stands below the
 * photo, over its bottom edge (globals.css).
 */
export default function Hero() {
  const { t, ready, rtl, scrollTo } = useSite();
  const h = t.hero;
  const n = h.slides.length;
  const root = useRef<HTMLElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const api = useRef<{ go: (to: number, dir: 1 | -1) => void }>({ go: () => {} });

  useGSAP(
    () => {
      const el = root.current!;
      const q = gsap.utils.selector(el);
      const medias = q<HTMLElement>(".hero__media");
      const copies = q<HTMLElement>(".hero__slide");
      const fills = q<HTMLElement>(".hero__seg-fill");
      const motion = matchMedia(MOTION_OK).matches;
      const flip = rtl ? -1 : 1;
      let timer: gsap.core.Tween | null = null;
      let swap: gsap.core.Timeline | null = null;
      const hold = { controls: false, focus: false, form: false, hidden: document.hidden, covered: false, intro: !ready };
      const held = () => Object.values(hold).some(Boolean);
      const sync = () => timer?.paused(held());

      // Resting state: first slide up, the others waiting behind it.
      gsap.set(medias, { autoAlpha: (i) => (i === 0 ? 1 : 0), zIndex: (i) => (i === 0 ? 1 : 0) });
      gsap.set(copies, { autoAlpha: (i) => (i === 0 ? 1 : 0) });
      gsap.set(fills, { "--filled": 0 });

      const startTimer = () => {
        timer?.kill();
        const i = activeRef.current;
        gsap.set(fills, { "--filled": (k: number) => (k < i ? 1 : 0) });
        if (!motion) {
          gsap.set(fills[i], { "--filled": 1 }); // reduced motion: no autoplay, the strip shows the position
          return;
        }
        timer = gsap.fromTo(
          fills[i],
          { "--filled": 0 },
          { "--filled": 1, duration: SLIDE_S, ease: "none", onComplete: () => go((i + 1) % n, 1) },
        );
        sync();
      };

      const go = (to: number, dir: 1 | -1) => {
        const from = activeRef.current;
        if (to === from) return;
        swap?.progress(1); // finish a swap still in flight, then start from a clean state
        activeRef.current = to;
        setActive(to);
        const [outM, inM, outC, inC] = [medias[from], medias[to], copies[from], copies[to]];
        if (!motion) {
          gsap.set(outM, { autoAlpha: 0, zIndex: 0 });
          gsap.set(inM, { autoAlpha: 1, zIndex: 1 });
          gsap.set(outC, { autoAlpha: 0 });
          gsap.set(inC, { autoAlpha: 1 });
          startTimer();
          return;
        }
        // The new photo wipes in from the side it comes from.
        const fromEnd = dir * flip > 0;
        swap = gsap
          .timeline()
          .set(outM, { zIndex: 1 })
          .set(inM, { zIndex: 2, autoAlpha: 1, clipPath: fromEnd ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" })
          .to(inM, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, ease: "expo.inOut" }, 0)
          .fromTo(inM.querySelector(".photo__in"), { scale: 1.2 }, { scale: 1.05, duration: 2, ease: "expo.out" }, 0)
          .to(inM.querySelector(".photo__in"), { scale: 1, duration: SLIDE_S - 1.4, ease: "none" }, 2)
          .set(outM, { autoAlpha: 0, zIndex: 0 }, 1.25)
          .to(outC.querySelectorAll(".mask__in"), { yPercent: -110, duration: 0.55, ease: "power3.in", stagger: 0.05 }, 0)
          .to(outC.querySelectorAll(".hero__text, .hero__cta"), { autoAlpha: 0, duration: 0.3 }, 0)
          .to(outC.querySelector(".hero__bar"), { scaleY: 0, duration: 0.55, ease: "power3.in" }, 0.05)
          .set(outC, { autoAlpha: 0 }, 0.62)
          .set(inC, { autoAlpha: 1 }, 0.5)
          .fromTo(inC.querySelector(".hero__bar"), { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: "expo.out" }, 0.5)
          .fromTo(inC.querySelectorAll(".mask__in"), { yPercent: 110 }, { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.09 }, 0.55)
          .fromTo(inC.querySelectorAll(".hero__text, .hero__cta"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 }, 0.8);
        startTimer();
      };
      api.current.go = go;

      // Intro, once the preloader has handed over.
      if (ready) {
        if (motion) {
          gsap
            .timeline({ delay: 0.15 })
            .fromTo(medias[0].querySelector(".photo__in"), { scale: 1.2 }, { scale: 1.05, duration: 2.2, ease: "expo.out" }, 0)
            .to(medias[0].querySelector(".photo__in"), { scale: 1, duration: SLIDE_S - 1.4, ease: "none" }, 2.2)
            .from(copies[0].querySelector(".hero__bar"), { scaleY: 0, duration: 1.1, ease: "expo.out" }, 0.25)
            .from(copies[0].querySelectorAll(".mask__in"), { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1 }, 0.35)
            .from(copies[0].querySelectorAll(".hero__text, .hero__cta"), { y: 20, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.1 }, 0.6)
            .from(q(".hero__seg"), { scaleY: 0, duration: 1.1, ease: "expo.out", stagger: 0.1 }, 0.5);
        }
        startTimer();
      }

      // The timer waits while someone is on the controls, typing in the booking
      // form, away from the tab, or once the page has risen over the hero.
      const onVis = () => {
        hold.hidden = document.hidden;
        sync();
      };
      const onFocus = () => {
        const a = document.activeElement;
        hold.focus = !!a && el.contains(a);
        hold.form = !!a?.closest?.(".book, .pop");
        sync();
      };
      document.addEventListener("visibilitychange", onVis);
      document.addEventListener("focusin", onFocus);
      document.addEventListener("focusout", onFocus);
      const controls = q<HTMLElement>(".hero__strip");
      const over = (v: boolean) => () => {
        hold.controls = v;
        sync();
      };
      const enter = over(true);
      const leave = over(false);
      controls.forEach((c) => {
        c.addEventListener("pointerenter", enter);
        c.addEventListener("pointerleave", leave);
      });

      // The whole first screen — photo, message and booking widget — stays put and
      // the page slides up over it; nothing in it moves. It lets go only once the
      // sheet, hem included, has reached the top, so it is fully covered by then.
      // No pin spacing: the page keeps its length and nothing below moves. On a
      // screen shorter than the hero, it scrolls up to the widget first, then holds.
      const sheet = document.querySelector<HTMLElement>(".sheet");
      const fix = sheet
        ? ScrollTrigger.create({
            trigger: el,
            start: () => (el.offsetHeight > window.innerHeight ? "bottom bottom" : "top top"),
            endTrigger: sheet,
            end: () => `top+=${sheet.querySelector<SVGElement>(".hem")?.getBoundingClientRect().height ?? 0} top`,
            pin: true,
            pinSpacing: false,
          })
        : null;
      const cover = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          hold.covered = self.progress > 0.55;
          sync();
        },
      });

      return () => {
        timer?.kill();
        swap?.kill();
        cover.kill();
        fix?.kill();
        document.removeEventListener("visibilitychange", onVis);
        document.removeEventListener("focusin", onFocus);
        document.removeEventListener("focusout", onFocus);
        controls.forEach((c) => {
          c.removeEventListener("pointerenter", enter);
          c.removeEventListener("pointerleave", leave);
        });
      };
    },
    { dependencies: [ready, rtl], scope: root, revertOnUpdate: true },
  );

  // The hero is laid out around the widget and the message, whose heights change
  // with the screen, the language and the form's state; CSS gets them as
  // --book-h and --msg-h. They can change the hero's height, so the pin is re-measured.
  useEffect(() => {
    const el = root.current!;
    const card = el.querySelector<HTMLElement>(".book__card");
    const stack = el.querySelector<HTMLElement>(".hero__stack");
    if (!card || !stack) return;
    let last = "";
    const measure = () => {
      const [b, m] = [card.offsetHeight, stack.offsetHeight];
      if (`${b}/${m}` === last) return;
      last = `${b}/${m}`;
      el.style.setProperty("--book-h", `${b}px`);
      el.style.setProperty("--msg-h", `${m}px`);
      ScrollTrigger.refresh();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(card);
    ro.observe(stack);
    measure();
    return () => ro.disconnect();
  }, []);

  const step = (dir: 1 | -1) => api.current.go((activeRef.current + dir + n) % n, dir);

  // Swipe on touch screens.
  const drag = useRef<{ x: number; y: number } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") drag.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx * (rtl ? -1 : 1) < 0 ? 1 : -1);
  };

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero__stage" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (drag.current = null)}>
        <div className="hero__medias">
          {h.slides.map((s, i) => (
            <div className="hero__media" key={i} style={{ "--focus": HERO_FOCUS[i] } as React.CSSProperties}>
              <Photo src={HERO_IMAGES[i]} alt={s.alt} sizes="100vw" priority={i === 0} />
            </div>
          ))}
        </div>
        <div className="hero__veil" aria-hidden />

        <div className="hero__strip" role="group" aria-label={h.slidesLabel}>
          {h.slides.map((s, i) => (
            <button
              key={i}
              type="button"
              className="hero__seg"
              aria-label={s.title.join(" ")}
              aria-current={active === i ? "step" : undefined}
              onClick={() => api.current.go(i, i > activeRef.current ? 1 : -1)}
            >
              <span className="hero__seg-fill" />
            </button>
          ))}
        </div>

        <div className="hero__slides">
          <div className="hero__stack">
            {h.slides.map((s, i) => {
              const Tag = i === 0 ? "h1" : "p";
              return (
                <div className="hero__slide" key={i} aria-hidden={active !== i} inert={active !== i}>
                  {/* The brand bar runs along the title only; the text lines up with the title. */}
                  <div className="hero__head">
                    <span className="hero__bar" aria-hidden />
                    <Tag className="hero__title">
                      {s.title.map((l) => (
                        <span className="mask" key={l}>
                          <span className="mask__in">{l}</span>
                        </span>
                      ))}
                    </Tag>
                  </div>
                  <p className="hero__text">{s.text}</p>
                  {/* The secondary action: the text link, as "Find a doctor" in Find care. */}
                  <div className="hero__cta">
                    <a
                      href={s.cta.href}
                      className="tlink"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo(s.cta.href, { duration: 1.4 });
                      }}
                    >
                      {s.cta.label}
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <Booking />
    </section>
  );
}
