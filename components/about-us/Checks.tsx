"use client";

import { useRef, useState, type CSSProperties } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { ABOUT_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { BrandLabel, Lines, Photo } from "../ui";
import { useCopy } from "./AboutUs";

/** One photo per check, in the list's order. Medicines and hands are stand-ins until RAH sends its own. */
const PHOTOS = [
  "/images/rah/service-cardiology.jpg",
  "/images/rah/find-team.jpg",
  ABOUT_IMAGES.quality[2],
  "/images/rah/service-surgery.jpg",
  ABOUT_IMAGES.quality[4],
  "/images/test/room.jpg",
];
const LAST = PHOTOS.length - 1;
/** Share of each check's scroll spent holding still on it; the rest moves on to the next. */
const HOLD = 0.5;

/**
 * Quality and patient safety: six checks, each with its own photo. The picture
 * and a large number stay in place while the list scrolls past; only the
 * current check is lit and open, and its photo rises over the one before it.
 */
export default function Checks() {
  const c = useCopy().quality;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollTo } = useSite();

  useGSAP(
    () => {
      const el = root.current!;
      const track = el.querySelector<HTMLElement>(".au-chk__track")!;
      const head = el.querySelector<HTMLElement>(".au-chk__head")!;
      const rows = gsap.utils.toArray<HTMLElement>(".au-chk__list li", el);
      const photos = gsap.utils.toArray<HTMLElement>(".au-chk__pic", el);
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
          const at = Math.min(LAST, Math.floor(progress * PHOTOS.length));
          const within = progress * PHOTOS.length - at;
          const go = at === LAST ? 0 : gsap.utils.clamp(0, 1, (within - HOLD) / (1 - HOLD));
          const f = at + go * go * (3 - 2 * go);
          const lit = rows.map((_, i) => Math.max(0, 1 - Math.abs(f - i)));
          rows.forEach((r, i) => {
            r.style.setProperty("--o", lit[i].toFixed(4));
            r.style.setProperty("--p", String(i < at ? 1 : i > at ? 0 : Math.min(1, within / (at === LAST ? 1 : HOLD + 0.2))));
          });
          // Each photo rises over the last as the list moves on.
          photos.forEach((ph, i) => ph.style.setProperty("--r", gsap.utils.clamp(0, 1, f - i + 1).toFixed(4)));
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
        return () => {
          track.style.transform = "";
          el.style.removeProperty("--n");
          photos.forEach((ph) => ph.style.removeProperty("--r"));
          rows.forEach((r) => ["--o", "--p"].forEach((v) => r.style.removeProperty(v)));
        };
      });
      mm.add(`(prefers-reduced-motion: reduce), (max-width: 899px)`, () => {
        addEventListener("resize", measure);
        document.fonts?.ready.then(measure);
        return () => removeEventListener("resize", measure);
      });
    },
    { scope: root },
  );

  const pick = (i: number) => {
    const el = root.current!;
    const run = el.offsetHeight - innerHeight;
    // Where the scroll sets the check, a click travels to that check's place in it.
    if (matchMedia(`${MOTION_OK} and ${DESKTOP}`).matches)
      scrollTo(el.getBoundingClientRect().top + scrollY + (run * (i + HOLD / 2)) / PHOTOS.length, { duration: 1 });
    else setActive(i);
  };

  return (
    <section className="au-chk" id="quality" ref={root} style={{ "--at": active } as CSSProperties}>
      <div className="au-chk__stage">
        <div className="au-chk__view" dir="ltr">
          {PHOTOS.map((src, i) => (
            <div className="au-chk__pic" data-on={i <= active} key={src} aria-hidden={active !== i}>
              <Photo src={src} alt={c.alts[i]} sizes="(max-width: 899px) 150vw, 75vw" />
            </div>
          ))}
          <div className="au-chk__count" aria-hidden="true">
            <span className="au-chk__digits">
              <span>
                {PHOTOS.map((_, i) => (
                  <b key={i}>0{i + 1}</b>
                ))}
              </span>
            </span>
            <span className="au-chk__of">/0{PHOTOS.length}</span>
            <span className="au-chk__ticks">
              {PHOTOS.map((_, i) => (
                <i key={i} data-on={i <= active} />
              ))}
            </span>
          </div>
        </div>
        <div className="au-chk__copy">
          <div className="au-chk__track">
            <div className="au-chk__head">
              <BrandLabel index="06">{c.label}</BrandLabel>
              <Lines lines={c.title} className="h2" />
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
