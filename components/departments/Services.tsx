"use client";

import { useRef } from "react";
import { departmentPhotos } from "@/lib/departmentPage";
import { departmentsDictionaries, type Department } from "@/lib/departments";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { serviceHref } from "@/lib/servicePage";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Photo } from "../ui";
import { useCarry } from "./parts";

/**
 * A department's services, any number of them, four to a row: a photo with a
 * step cut out of its lower corner, which holds the arrow. Pointed at, the
 * arrow turns to the upper corner. Two services stand beside the title, three
 * share the row. A light blue panel stands behind the lower part of the cards
 * only, open to one side of the screen, to set them apart from the doctors.
 * A card opens the service's own page.
 */
export function Services({ dept, index }: { dept: Department; index: string }) {
  const { locale } = useSite();
  const root = useRef<HTMLElement>(null);
  const d = departmentsDictionaries[locale];
  const photos = departmentPhotos[dept.slug].services;
  const n = dept.services.length;
  const carry = useCarry();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const cards = gsap.utils.toArray<HTMLElement>(".ds__card", root.current);
        const part = (els: Element[], sel: string) => els.flatMap((el) => [...el.querySelectorAll(sel)]);
        gsap.set(part(cards, ".ds__ph"), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(part(cards, ".ds__sq"), { scale: 0 });
        gsap.set(part(cards, "h3, p"), { autoAlpha: 0, y: 26 });
        const grid = root.current!.querySelector(".ds__grid");
        gsap.fromTo(grid, { "--grow": 0 }, { "--grow": 1, duration: 1.5, ease: "expo.inOut", scrollTrigger: { trigger: grid, start: "top 82%", once: true } });
        ScrollTrigger.batch(cards, {
          start: "top 82%",
          once: true,
          onEnter: (b) => {
            const each = { stagger: 0.12, overwrite: true };
            gsap.to(part(b, ".ds__ph"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.25, ease: "expo.inOut", ...each });
            gsap.fromTo(part(b, ".photo__in"), { scale: 1.35 }, { scale: 1, duration: 1.9, ease: "expo.out", delay: 0.25, stagger: 0.12 });
            gsap.to(part(b, ".ds__sq"), { scale: 1, duration: 0.7, ease: "back.out(1.6)", delay: 0.85, ...each });
            gsap.to(part(b, "h3, p"), { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out", delay: 0.7, stagger: 0.06 });
          },
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="sec ds" id="services" data-n={n < 4 ? n : undefined} ref={root}>
      <SecHead index={index} label={d.page.services} lines={d.page.servicesLines} />
      <ul className="ds__grid">
        {dept.services.map((s, i) => (
          <li key={s.name}>
            <a className="ds__card" href={serviceHref(locale, dept.slug, i)} {...carry}>
              <span className="ds__ph" style={{ "--at": photos[i].at } as React.CSSProperties}>
                <span className="ds__cut">
                  <Photo src={photos[i].src} sizes="(max-width: 699px) 100vw, 33vw" />
                </span>
              </span>
              <span className="ds__sq" aria-hidden>
                <svg viewBox="0 0 24 24">
                  <path d="M3 12h17M13 5l7 7-7 7" />
                </svg>
              </span>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
