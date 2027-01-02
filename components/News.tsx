"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, MOTION_OK, PHONE } from "@/lib/gsap";
import { createSteps } from "@/lib/steps";
import { SHOW_MEDIA } from "@/lib/content";
import { NEWS_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, isRemote, Lines } from "./ui";

/**
 * Latest news as an index and a viewer: the list on one side, the
 * selected one's photo in a white mount on the other, a turquoise block behind
 * its top corner and Find care's dot field behind its lower far corner.
 * Pointing at or focusing a row brings its photo up. On a phone the photo
 * and the whole list hold on the screen together, and each scroll selects the next.
 */
export default function News() {
  const { t, href, scrollTo } = useSite();
  const page = SHOW_MEDIA ? href("/media") : "#";
  const nw = t.news;
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const z = useRef(1);

  const { contextSafe } = useGSAP({ scope: root });
  const show = contextSafe((i: number) => {
    if (i === activeRef.current) return;
    const down = i > activeRef.current;
    activeRef.current = i;
    setActive(i);
    const sheets = gsap.utils.toArray<HTMLElement>(".digest__sheet", root.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(sheets, { zIndex: (k) => (k === i ? 1 : 0), clipPath: "none" });
      return;
    }
    gsap.set(sheets[i], { zIndex: ++z.current, clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" });
    // Set off by the pointer, so it moves on the first frame (an out-ease), as in the services list.
    gsap.to(sheets[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "expo.out", overwrite: true });
    gsap.fromTo(sheets[i].querySelector("img"), { scale: 1.08 }, { scale: 1, duration: 1.2, ease: "expo.out", overwrite: true });
  });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${PHONE}`, () => {
        createSteps({
          trigger: root.current!.querySelector(".digest__grid")!,
          steps: nw.items.length,
          stepVh: 45,
          hold: 0.3,
          onStep: (i) => show(i),
          scrollTo,
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="digest sec" id="news" ref={root}>
      <header className="sec__head">
        <div>
          <BrandLabel index="05">{nw.eyebrow}</BrandLabel>
          <Lines lines={nw.lines} className="h2" />
        </div>
        <Cta href={page}>{nw.all}</Cta>
      </header>

      <div className="digest__grid">
        <div className="digest__viewer" data-reveal="start">
          <span className="digest__block" aria-hidden />
          <div className="digest__mat">
            {nw.items.map((it, i) => (
              <div className="digest__sheet" key={it.title} aria-hidden={active !== i}>
                <Image
                  src={NEWS_IMAGES[i].src}
                  alt={it.title}
                  fill
                  sizes="(max-width: 900px) 80vw, 32vw"
                  unoptimized={isRemote(NEWS_IMAGES[i].src)}
                  style={{ objectPosition: NEWS_IMAGES[i].at }}
                />
              </div>
            ))}
          </div>
          <span className="digest__dots" aria-hidden />
        </div>

        <ol className="digest__list">
          {nw.items.map((it, i) => (
            <li key={it.title} data-reveal="end">
              <a
                href={page}
                className="digest__row"
                aria-current={active === i ? "true" : undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && show(i)}
                onFocus={() => show(i)}
              >
                <span className="digest__date">{it.date}</span>
                <span className="digest__title">{it.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
