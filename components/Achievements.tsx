"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { SHOW_ACHIEVEMENTS } from "@/lib/content";
import { HOME_ACHIEVEMENT_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, isRemote, Lines } from "./ui";

/**
 * Latest achievements as an index and a viewer: the list on one side, the
 * selected one's photo in a white mount on the other, a turquoise block behind
 * its top corner and Find care's dot field behind its lower far corner.
 * Pointing at or focusing a row brings its photo up.
 */
export default function Achievements() {
  const { t, href } = useSite();
  const page = SHOW_ACHIEVEMENTS ? href("/achievements") : "#";
  const a = t.achievements;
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
    const sheets = gsap.utils.toArray<HTMLElement>(".ach__sheet", root.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(sheets, { zIndex: (k) => (k === i ? 1 : 0), clipPath: "none" });
      return;
    }
    gsap.set(sheets[i], { zIndex: ++z.current, clipPath: down ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" });
    // Set off by the pointer, so it moves on the first frame (an out-ease), as in the services list.
    gsap.to(sheets[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.85, ease: "expo.out", overwrite: true });
    gsap.fromTo(sheets[i].querySelector("img"), { scale: 1.08 }, { scale: 1, duration: 1.2, ease: "expo.out", overwrite: true });
  });

  return (
    <section className="ach sec" id="achievements" ref={root}>
      <header className="sec__head">
        <div>
          <BrandLabel index="05">{a.eyebrow}</BrandLabel>
          <Lines lines={a.lines} className="h2" />
        </div>
        <Cta href={page}>{a.all}</Cta>
      </header>

      <div className="ach__grid">
        <div className="ach__viewer" data-reveal="start">
          <span className="ach__block" aria-hidden />
          <div className="ach__mat">
            {a.items.map((it, i) => (
              <div className="ach__sheet" key={it.title} aria-hidden={active !== i}>
                <Image
                  src={HOME_ACHIEVEMENT_IMAGES[i].src}
                  alt={it.title}
                  fill
                  sizes="(max-width: 900px) 80vw, 32vw"
                  unoptimized={isRemote(HOME_ACHIEVEMENT_IMAGES[i].src)}
                  style={{ objectPosition: HOME_ACHIEVEMENT_IMAGES[i].at }}
                />
              </div>
            ))}
          </div>
          <span className="ach__dots" aria-hidden />
        </div>

        <ol className="ach__list">
          {a.items.map((it, i) => (
            <li key={it.title} data-reveal="end">
              <a
                href={page}
                className="ach__row"
                aria-current={active === i ? "true" : undefined}
                onPointerEnter={() => show(i)}
                onFocus={() => show(i)}
              >
                <span className="ach__year">{it.year}</span>
                <span className="ach__title">{it.title}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
