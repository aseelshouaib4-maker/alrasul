"use client";

import { useRef, useState, type CSSProperties } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { BrandLabel, Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

/** Where each check lives in the bedside photo, as shares of its width and height. */
const SPOTS = [
  [0.59, 0.755], // the patient's wrist: who you are
  [0.395, 0.52], // the monitor: results passed on
  [0.355, 0.235], // the drip stand: medicines
  [0.86, 0.63], // the patient's arm, prepared: surgery
  [0.475, 0.43], // the gloved hand: hygiene
  [0.61, 0.53], // the bed rail: falls
];
const ZOOM = 1.5;

const LAST = SPOTS.length - 1;
/** Share of each check's scroll spent holding still on it; the rest moves on to the next. */
const HOLD = 0.5;

/**
 * Quality and patient safety: one real bedside, and the six checks where they
 * happen in it. The photo and a large number stay in place while the list
 * scrolls past; only the current check is lit and open, and the camera moves to
 * its place in the photo. The list and the points jump to one.
 */
export default function Checks() {
  const c = useCopy().quality;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const { scrollTo } = useSite();

  useGSAP(
    () => {
      const el = root.current!;
      const track = el.querySelector<HTMLElement>(".au-chk__track")!;
      const head = el.querySelector<HTMLElement>(".au-chk__head")!;
      const rows = gsap.utils.toArray<HTMLElement>(".au-chk__list li", el);
      let closed: number[] = [];
      let open: number[] = [];
      let first = 0;

      const measure = () => {
        open = rows.map((r) => r.querySelector("p")!.offsetHeight);
        closed = rows.map((r) => r.querySelector("button")!.offsetHeight);
        first = head.offsetHeight;
        rows.forEach((r, i) => r.style.setProperty("--e", `${open[i]}px`));
      };
      measure();

      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        // Everything follows the scroll: which row is open, where the list stands, the number.
        const draw = (progress: number) => {
          const at = Math.min(LAST, Math.floor(progress * SPOTS.length));
          const within = progress * SPOTS.length - at;
          const go = at === LAST ? 0 : gsap.utils.clamp(0, 1, (within - HOLD) / (1 - HOLD));
          const f = at + go * go * (3 - 2 * go);
          const lit = rows.map((_, i) => Math.max(0, 1 - Math.abs(f - i)));
          rows.forEach((r, i) => {
            r.style.setProperty("--o", lit[i].toFixed(4));
            r.style.setProperty("--p", String(i < at ? 1 : i > at ? 0 : Math.min(1, within / (at === LAST ? 1 : HOLD + 0.2))));
          });
          let top = first;
          for (let i = 0; i < at; i++) top += closed[i] + lit[i] * open[i];
          top += (f - at) * (closed[at] + lit[at] * open[at]);
          // The first check opens under the title; later ones settle a little lower each time.
          const h = innerHeight;
          const rest = f < 1 ? first + (h * 0.36 - first) * f : h * (0.36 + 0.045 * (f - 1));
          track.style.transform = `translate3d(0, ${rest - top}px, 0)`;
          el.style.setProperty("--n", f.toFixed(4));
          setActive(Math.round(f));
        };
        ScrollTrigger.create({
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => draw(self.progress),
          onRefresh: (self) => {
            measure();
            draw(self.progress);
          },
        });
        ScrollTrigger.create({ trigger: el, start: "top 35%", end: "max", onToggle: (self) => setNear(self.isActive) });
        return () => {
          track.style.transform = "";
          el.style.removeProperty("--n");
          rows.forEach((r) => ["--o", "--p"].forEach((v) => r.style.removeProperty(v)));
        };
      });
      mm.add(`(prefers-reduced-motion: reduce), (max-width: 899px)`, () => {
        setNear(true);
        addEventListener("resize", measure);
        document.fonts?.ready.then(measure);
        return () => removeEventListener("resize", measure);
      });
    },
    { scope: root },
  );

  // The camera: bring the active spot toward the middle, above the number, never past the photo's edge.
  useGSAP(
    () => {
      const view = root.current!.querySelector<HTMLElement>(".au-chk__view")!;
      const cam = root.current!.querySelector<HTMLElement>(".au-chk__cam")!;
      const aim = (instant = false) => {
        const [vw, vh, w, h] = [view.clientWidth, view.clientHeight, cam.offsetWidth, cam.offsetHeight];
        const k = near ? ZOOM : 1;
        const [sx, sy] = SPOTS[active];
        const at = (spot: number, size: number, box: number, middle: number) => Math.min(0, Math.max(box - size * k, box * middle - spot * size * k));
        const move = matchMedia(MOTION_OK).matches && !instant;
        cam.style.setProperty("--k", String(k));
        gsap.to(cam, { x: at(sx, w, vw, 0.5), y: at(sy, h, vh, 0.4), scale: k, duration: move ? 1.8 : 0, ease: "expo.inOut", overwrite: true });
      };
      aim();
      const onSize = () => aim(true);
      addEventListener("resize", onSize);
      return () => removeEventListener("resize", onSize);
    },
    { scope: root, dependencies: [active, near] },
  );

  const pick = (i: number) => {
    const el = root.current!;
    const run = el.offsetHeight - innerHeight;
    // Where the scroll sets the check, a click travels to that check's place in it.
    if (matchMedia(`${MOTION_OK} and ${DESKTOP}`).matches)
      scrollTo(el.getBoundingClientRect().top + scrollY + (run * (i + HOLD / 2)) / SPOTS.length, { duration: 1 });
    else setActive(i);
  };

  return (
    <section className="au-chk" id="quality" ref={root} style={{ "--at": active } as CSSProperties}>
      <div className="au-chk__stage">
        <div className="au-chk__view" dir="ltr">
          <div className="au-chk__cam">
            <Photo src="/images/rah/service-cardiology.jpg" alt={c.alt} sizes="(max-width: 899px) 150vw, 75vw" />
            {SPOTS.map(([x, y], i) => (
              <button
                type="button"
                className="au-chk__spot"
                key={i}
                data-on={active === i}
                style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                aria-label={`${c.items[i].name}: ${c.show}`}
                onClick={() => pick(i)}
              />
            ))}
          </div>
          <div className="au-chk__count" aria-hidden="true">
            <span className="au-chk__digits">
              <span>
                {SPOTS.map((_, i) => (
                  <b key={i}>0{i + 1}</b>
                ))}
              </span>
            </span>
            <span className="au-chk__of">/0{SPOTS.length}</span>
            <span className="au-chk__ticks">
              {SPOTS.map((_, i) => (
                <i key={i} data-on={i <= active} />
              ))}
            </span>
          </div>
        </div>
        <div className="au-chk__copy">
          <div className="au-chk__track">
            <div className="au-chk__head">
              <BrandLabel>{c.label}</BrandLabel>
              <Lines lines={c.title} className="au-title" />
            </div>
            <ol className="au-chk__list">
              {c.items.map((it, i) => (
                <li key={it.name} data-on={active === i}>
                  <button type="button" aria-expanded={active === i} onClick={() => pick(i)}>
                    <span>{it.name}</span>
                  </button>
                  <div className="au-chk__more">
                    <p>{it.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
