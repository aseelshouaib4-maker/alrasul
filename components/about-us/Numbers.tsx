"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP, PHONE } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { useSite } from "../SiteContext";
import { fmt } from "../motion";
import { BrandLabel, Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

const PHOTOS = ["rah/service-diagnostics", "rah/find-team", "test/room", "rah/service-surgery", "rah/hero-emergency"].map((n) => `/images/${n}.jpg`);

/**
 * RAH in numbers: five tall photos side by side, each with its figure. The
 * screen holds while scrolling on opens them in turn, each saying what its
 * figure means; pointing at one, tapping or focusing it opens it too. On a
 * phone one large photo shows at a time, and each scroll wipes the next up over it.
 */
export default function Numbers() {
  const n = useCopy().numbers;
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  const { scrollTo } = useSite();
  const pin = useRef<ReturnType<typeof createSteps> | null>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and (min-width: 560px)`, () => {
        const q = gsap.utils.selector(root);
        const nums = q<HTMLElement>(".au-num__v");
        const tl = gsap.timeline({ scrollTrigger: { trigger: ".au-num__strips", start: "top 62%", toggleActions: "play none none reverse" } });
        q<HTMLElement>(".au-num__strip").forEach((s, i) => {
          const c = { v: 0 };
          const at = i * 0.13;
          tl.fromTo(s, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.inOut" }, at)
            .fromTo(s.querySelector(".photo__in"), { scale: 1.35 }, { scale: 1, duration: 1.9, ease: "expo.out" }, at + 0.25)
            .to(c, { v: n.items[i].value, duration: 1.5, ease: "power3.out", onUpdate: () => (nums[i].textContent = fmt(c.v)) }, at + 0.7);
        });
      });
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        let last = 0;
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            const i = Math.min(n.items.length - 1, Math.floor(self.progress * n.items.length));
            if (i !== last) setOpen((last = i));
          },
        });
      });
      mm.add(`${MOTION_OK} and ${PHONE}`, () => {
        const q = gsap.utils.selector(root);
        const nums = q<HTMLElement>(".au-num__v");
        let tween: gsap.core.Tween | undefined;
        const count = (i: number) => {
          tween?.progress(1).kill();
          const c = { v: 0 };
          tween = gsap.to(c, { v: n.items[i].value, duration: 1.2, ease: "power3.out", onUpdate: () => (nums[i].textContent = fmt(c.v)) });
        };
        gsap.fromTo(
          ".au-num__strips",
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.3,
            ease: "expo.inOut",
            scrollTrigger: { trigger: ".au-num__strips", start: "top 80%", toggleActions: "play none none reverse", onEnter: () => count(0) },
          },
        );
        pin.current = createSteps({
          trigger: root.current!.querySelector(".au-num__stage")!,
          steps: n.items.length,
          stepVh: 70, // far enough apart that a hard swipe does not skip one
          hold: 0.32,
          onStep: (i, from) => {
            setOpen(i);
            if (i > from) count(i);
          },
          scrollTo,
        });
        return () => {
          tween?.progress(1).kill();
          pin.current = null;
        };
      });
    },
    { scope: root, dependencies: [n], revertOnUpdate: true },
  );

  return (
    <section className="au-num" id="numbers" ref={root}>
      <div className="au-num__stage">
        <div className="au-num__copy">
          <BrandLabel index="03">{n.label}</BrandLabel>
          <Lines lines={n.title} className="h2" />
          <p className="au-text" data-reveal="">
            {n.text}
          </p>
        </div>
        <ul className="au-num__strips">
          {n.items.map((it, i) => (
            <li className="au-num__strip" data-open={open === i} data-on={i <= open} key={it.label} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)}>
              <div className="au-num__pic">
                <Photo src={PHOTOS[i]} alt={it.alt} sizes="(max-width: 899px) 100vw, 60vw" />
              </div>
              <button type="button" className="au-num__btn" aria-expanded={open === i} onClick={() => (pin.current ? pin.current.go(i) : setOpen(i))} onFocus={() => setOpen(i)}>
                <span className="au-num__fig" dir="ltr">
                  {it.prefix}
                  <span className="au-num__v">{it.value}</span>
                  {it.suffix}
                </span>
                <span className="au-num__label">{it.label}</span>
                <span className="au-num__more">
                  <span>{it.text}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {/* Phones only: which of the five is showing, and a way to jump to another. */}
        <div className="au-num__ticks">
          {n.items.map((it, i) => (
            <button type="button" key={it.label} aria-label={it.label} aria-current={open === i ? "step" : undefined} data-on={i <= open} onClick={() => pin.current?.go(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
