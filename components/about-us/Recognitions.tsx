"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta, Lines } from "../ui";
import { useCopy } from "./AboutUs";

/** Pixels a second the row travels when nobody touches it. */
const SPEED = 38;

/** Recognitions: the certificates in white mounts, passing slowly by. The row rests under the pointer and can be dragged. */
export default function Recognitions() {
  const r = useCopy().recognitions;
  const { rtl, href } = useSite();
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const view = root.current!.querySelector<HTMLElement>(".au-rec__view")!;
        const row = root.current!.querySelector<HTMLElement>(".au-rec__row")!;
        const flow = rtl ? 1 : -1; // the way reading runs on
        let x = 0;
        let v = flow * SPEED;
        let rest = false;
        let drag: number | null = null;
        let seen = false;
        const io = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
        io.observe(view);
        const tick = (_: number, ms: number) => {
          if (!seen) return;
          const dt = Math.min(ms, 60) / 1000;
          if (drag === null) {
            const want = rest ? 0 : flow * SPEED;
            v += (want - v) * Math.min(1, dt * 3);
            x += v * dt;
          }
          const half = row.scrollWidth / 2;
          x = rtl ? ((x % half) + half) % half : -(((-x % half) + half) % half);
          row.style.transform = `translate3d(${x}px,0,0)`;
        };
        gsap.ticker.add(tick);
        const over = (e: PointerEvent) => e.pointerType === "mouse" && (rest = true);
        const out = () => (rest = false);
        const down = (e: PointerEvent) => {
          drag = e.clientX;
          view.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
          if (drag === null) return;
          const d = e.clientX - drag;
          x += d;
          v = d * 40;
          drag = e.clientX;
        };
        const up = () => (drag = null);
        view.addEventListener("pointerenter", over);
        view.addEventListener("pointerleave", out);
        view.addEventListener("pointerdown", down);
        view.addEventListener("pointermove", move);
        view.addEventListener("pointerup", up);
        view.addEventListener("pointercancel", up);
        // Scrolling pushes the row along as well.
        let y0 = scrollY;
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: () => (y0 = scrollY),
          onUpdate: (self) => {
            x += flow * (self.scroll() - y0) * 0.45;
            y0 = self.scroll();
          },
        });
        gsap.from(".au-rec__in", {
          y: 160,
          duration: 1.4,
          ease: "expo.out",
          stagger: 0.07,
          scrollTrigger: { trigger: view, start: "top 85%", toggleActions: "play none none reverse" },
        });
        return () => {
          gsap.ticker.remove(tick);
          io.disconnect();
          row.style.transform = "";
          view.removeEventListener("pointerenter", over);
          view.removeEventListener("pointerleave", out);
          view.removeEventListener("pointerdown", down);
          view.removeEventListener("pointermove", move);
          view.removeEventListener("pointerup", up);
          view.removeEventListener("pointercancel", up);
        };
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <section className="au-rec" id="recognitions" ref={root}>
      <header className="au-rec__head">
        <div>
          <BrandLabel index="05">{r.label}</BrandLabel>
          <Lines lines={r.title} className="h2" />
        </div>
        <Cta href={href("/achievements/certificates")}>{r.cta}</Cta>
      </header>
      <div className="au-rec__view">
        <ul className="au-rec__row">
          {[0, 1].map((copy) =>
            r.items.map((c, i) => (
              <li className="au-rec__item" key={`${copy}-${i}`} aria-hidden={copy === 1}>
                <figure className="au-rec__in">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/images/test/cert-${i + 1}.svg`} width={465} height={659} alt="" draggable={false} />
                  <figcaption>
                    <span className="au-rec__year">{c.year}</span>
                    <span className="au-rec__title">{c.title}</span>
                  </figcaption>
                </figure>
              </li>
            )),
          )}
        </ul>
      </div>
    </section>
  );
}
