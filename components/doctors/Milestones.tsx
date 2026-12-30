"use client";

import { useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from "@/lib/gsap";
import { portfolioDictionaries, type Achievement } from "@/lib/portfolio";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Icon } from "../icons";
import { placeOf } from "../frames";

/** Achievements have two designs: true, the year on four tall columns, rolling on as the page is scrolled; false, the earlier row of panels. */
const ROLL: boolean = true;

type Props = { items: Achievement[]; index: string };

export function Milestones(props: Props) {
  return ROLL ? <Years {...props} /> : <Panels {...props} />;
}

/**
 * 02 Achievements. The stage sticks while the section goes by (CSS sticky: the
 * page itself is never held), and on it the year stands on four columns, a digit
 * on each. Every so far down, the next achievement comes: the digits that differ
 * roll to the new year and its words take the place of the last (GSAP; set off
 * by the scroll, then at its own speed). It begins at the earliest year with the
 * columns low, and they grow with every one that follows, to full height at the latest. The years at the foot go straight to
 * one. Without motion it is a plain list.
 */
function Years({ items: given, index }: Props) {
  const { locale, ready, scrollTo } = useSite();
  const t = portfolioDictionaries[locale].achievements;
  const [at, setAt] = useState(0);
  const root = useRef<HTMLElement>(null);
  const items = useMemo(() => [...given].sort((a, b) => a.year - b.year), [given]);
  const n = items.length;

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        const strips = gsap.utils.toArray<HTMLElement>(".yr__strip", root.current);
        const words = gsap.utils.toArray<HTMLElement>(".yr__one", root.current);
        let now = 0;
        const roll = () =>
          gsap.to(strips, { yPercent: (i: number) => -10 * Number(String(items[now].year)[i]), duration: 1.3, ease: "expo.inOut", stagger: 0.08, overwrite: true });
        const show = (i: number) => {
          if (i === now) return;
          const way = i > now ? 1 : -1;
          gsap.to(words[now].children, { y: -30 * way, opacity: 0, duration: 0.35, ease: "power2.in", overwrite: true });
          gsap.fromTo(words[i].children, { y: 46 * way, opacity: 0 }, { y: 0, opacity: 1, duration: 0.95, delay: 0.4, ease: "expo.out", stagger: 0.07, overwrite: true });
          now = i;
          setAt(i);
          roll();
          gsap.to(".yr__wheel", { "--grow": i / (n - 1), duration: 1.3, ease: "expo.inOut", overwrite: true });
        };
        gsap.set(
          words
            .slice(1)
            .map((w) => [...w.children])
            .flat(),
          { opacity: 0 },
        );

        // The columns rise one after another and the year rolls up from nothing.
        gsap.from(".yr__col", {
          yPercent: 101,
          duration: 1.3,
          ease: "expo.inOut",
          stagger: 0.1,
          scrollTrigger: { trigger: root.current, start: "top 60%", toggleActions: "play none none reverse" },
        });
        ScrollTrigger.create({
          trigger: root.current,
          start: "top 60%",
          onEnter: () => gsap.delayedCall(0.35, roll),
          onLeaveBack: () => gsap.to(strips, { yPercent: 0, duration: 0.8, ease: "power2.inOut", overwrite: true }),
        });
        ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => show(Math.min(n - 1, Math.floor(self.progress * n))),
        });
      });
    },
    { scope: root, dependencies: [ready, items], revertOnUpdate: true },
  );

  // To the middle of that year's stretch.
  const go = (i: number) => {
    const el = root.current!;
    scrollTo(placeOf(el) + ((i + 0.5) / n) * (el.offsetHeight - innerHeight));
  };

  return (
    <section className="yr" id="achievements" ref={root} style={{ "--n": n } as React.CSSProperties}>
      <div className="yr__stage">
        <div className="yr__side">
          <SecHead index={index} label={t.label} lines={t.lines} />
          <ol className="yr__list">
            {items.map((it) => (
              <li key={it.title} className="yr__one">
                <p className="yr__when">{it.year}</p>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </li>
            ))}
          </ol>
          <div className="yr__nav">
            {items.map((it, i) => (
              <button key={it.title} type="button" aria-label={`${it.year}: ${it.title}`} aria-current={i === at || undefined} onClick={() => go(i)}>
                {it.year}
              </button>
            ))}
          </div>
        </div>
        <div className="yr__wheel" aria-hidden>
          {[0, 1, 2, 3].map((c) => (
            <span key={c} className="yr__col">
              <span className="yr__win">
                <span className="yr__strip">
                  {Array.from({ length: 10 }, (_, d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * The earlier design, in words alone: a row of panels, one open and the others
 * narrow, as in the client's reference. The year stands at the head of each and
 * the title at its foot, on the same lines all the way across; the open one adds
 * what it was for. A square arrow at each end goes to the one before or after; a
 * click on a narrow panel opens it. On a phone they are a list, all open.
 */
function Panels({ items, index }: Props) {
  const { locale, ready } = useSite();
  const t = portfolioDictionaries[locale].achievements;
  const [at, setAt] = useState(0);
  const root = useRef<HTMLElement>(null);

  // The panels rise one after another, each from behind its own foot.
  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from(".ms__in", {
          yPercent: 101,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.09,
          scrollTrigger: { trigger: ".ms", start: "top 80%", toggleActions: "play none none reverse" },
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec" id="achievements" ref={root}>
      <SecHead index={index} label={t.label} lines={t.lines} />
      <div className="ms" style={{ "--n": items.length } as React.CSSProperties}>
        <button type="button" className="srv__btn ms__go" data-side="start" aria-label={t.prev} disabled={at === 0} onClick={() => setAt(at - 1)}>
          <Icon name="chevron-left" size={20} />
        </button>
        <ol className="ms__row">
          {items.map((it, i) => (
            <li key={it.title} className="ms__one" data-on={i === at} onClick={() => setAt(i)}>
              <div className="ms__in">
                <p className="ms__year">{it.year}</p>
                <div className="ms__foot">
                  <div className="ms__head">
                    <p className="ms__kind">{it.kind}</p>
                    <h3 className="ms__title">
                      <button type="button" aria-expanded={i === at} aria-controls={`ms-${i}`}>
                        {it.title}
                      </button>
                    </h3>
                  </div>
                  <p className="ms__text" id={`ms-${i}`}>
                    {it.text}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className="srv__btn ms__go" data-side="end" aria-label={t.next} disabled={at === items.length - 1} onClick={() => setAt(at + 1)}>
          <Icon name="chevron-right" size={20} />
        </button>
      </div>
    </section>
  );
}
