"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { portfolioDictionaries, type Achievement } from "@/lib/portfolio";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Icon } from "../icons";

/**
 * 02 Achievements, in words alone: a row of panels, one open and the others
 * narrow, as in the client's reference. The year stands at the head of each and
 * the title at its foot, on the same lines all the way across; the open one adds
 * what it was for. A square arrow at each end goes to the one before or after; a
 * click on a narrow panel opens it. On a phone they are a list, all open.
 */
export function Milestones({ items, index }: { items: Achievement[]; index: string }) {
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
