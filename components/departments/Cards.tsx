"use client";

import { useRef } from "react";
import { countOf, departmentsDictionaries, type DepartmentSlug } from "@/lib/departments";
import { teamOf } from "@/lib/directory";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { useCarry } from "./parts";

/**
 * One photo per department, all on the same pale ground with the object at the
 * start: public/images/departments/<slug>.webp. Arabic mirrors them, except these
 * two, which can't be read backwards (a liver, a heart trace): their Arabic files
 * are drawn so that mirroring sets them right.
 */
const OWN_ARABIC: DepartmentSlug[] = ["transplant", "intensive-care"];
const photoOf = (slug: DepartmentSlug, rtl: boolean) => `/images/departments/${slug}${rtl && OWN_ARABIC.includes(slug) ? "-ar" : ""}.webp`;

/**
 * All the departments, three to a row. A card is one link and says three things:
 * the department's name, how many services and how many doctors. The photos settle
 * into their cards row by row, then drift a little against the page.
 */
export default function Cards({ index }: { index: string }) {
  const carry = useCarry();
  const { locale, ready, rtl } = useSite();
  const d = departmentsDictionaries[locale];
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".dcard").forEach((card) => {
          const col = Math.round((3 * Math.abs(card.offsetLeft - (rtl ? root.current!.offsetWidth - card.offsetWidth : 0))) / root.current!.offsetWidth);
          gsap
            .timeline({ delay: col * 0.09, defaults: { ease: "expo.out", duration: 1.3 }, scrollTrigger: { trigger: card, start: "top 90%", toggleActions: "play none none reverse" } })
            .from(card, { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, 0)
            .from(card.querySelector(".dcard__obj"), { scale: 1.14 }, 0)
            .from(card.querySelectorAll(".dcard__words > *"), { y: 26, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.3);
          gsap.fromTo(card.querySelector(".dcard__drift"), { yPercent: 3 }, { yPercent: -3, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
    },
    { scope: root, dependencies: [ready, rtl], revertOnUpdate: true },
  );

  return (
    <section className="dcards sec" id="list" ref={root}>
      <SecHead index={index} label={d.list.eyebrow} lines={d.list.lines} />
      <ul className="dcards__grid">
        {d.items.map((it) => {
          const doctors = teamOf(locale, it.slug).length;
          return (
            <li key={it.slug}>
              <a className="dcard" href={`/${locale}/departments/${it.slug}`} {...carry}>
                <span className="dcard__obj" aria-hidden>
                  <span className="dcard__drift">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="dcard__pic" src={photoOf(it.slug, rtl)} alt="" loading="lazy" />
                  </span>
                </span>
                <span className="dcard__words">
                  <h3 className="dcard__name">{it.name}</h3>
                  <span className="dcard__n">
                    <span>{countOf("services", it.services.length, locale)}</span>
                    {/* The hospital's directory lists no doctors for some departments: those show their services alone. */}
                    {doctors > 0 && <span>{countOf("doctors", doctors, locale)}</span>}
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
