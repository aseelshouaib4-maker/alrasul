"use client";

import { useRef } from "react";
import { countOf, departmentsDictionaries, type DepartmentSlug } from "@/lib/departments";
import { teamOf } from "@/lib/directory";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Art, type ArtName } from "./art";
import { useCarry } from "./parts";

/**
 * How the object stands on its card (Bayan, 2026-12-27; the final images decide):
 * "crop"  cropped by the card's edge, on the side reading starts from
 * "out"   on the far side, taller than its card
 */
const LOOK: "crop" | "out" = "crop";

/**
 * STAND-INS: each department's object is a drawing until its photo is in. A photo
 * goes here as { src }, cut out on a clear ground; the card gives it its shadow.
 */
const OBJECTS: Record<DepartmentSlug, { art: ArtName } | { src: string }> = {
  emergency: { art: "ambulance" },
  outpatient: { art: "stethoscope" },
  pediatrics: { art: "crib" },
  obstetrics: { art: "feet" },
  neonatal: { art: "incubator" },
  "intensive-care": { art: "monitor" },
  operations: { art: "lamp" },
  transplant: { art: "liver" },
  imaging: { art: "scanner" },
  laboratory: { art: "microscope" },
  diagnostics: { art: "leads" },
  dialysis: { art: "dialysis" },
  physiotherapy: { art: "wheelchair" },
  hospitalization: { art: "bed" },
};

function Picture({ slug }: { slug: DepartmentSlug }) {
  const o = OBJECTS[slug];
  // eslint-disable-next-line @next/next/no-img-element
  return "src" in o ? <img className="dcard__pic" src={o.src} alt="" loading="lazy" /> : <Art name={o.art} className="dcard__pic" />;
}

/**
 * All the departments, three to a row. A card is one link and says three things:
 * the department's name, how many services and how many doctors. The objects come
 * in from the card's edge row by row, then drift a little against the page.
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
        const from = (rtl ? 1 : -1) * (LOOK === "crop" ? 1 : -1);
        gsap.utils.toArray<HTMLElement>(".dcard").forEach((card) => {
          const col = Math.round((3 * Math.abs(card.offsetLeft - (rtl ? root.current!.offsetWidth - card.offsetWidth : 0))) / root.current!.offsetWidth);
          gsap
            .timeline({ delay: col * 0.09, defaults: { ease: "expo.out", duration: 1.3 }, scrollTrigger: { trigger: card, start: "top 90%", toggleActions: "play none none reverse" } })
            .from(card, { autoAlpha: 0, duration: 0.6, ease: "power2.out" }, 0)
            .from(card.querySelector(".dcard__obj"), { xPercent: 45 * from, autoAlpha: 0 }, 0.1)
            .from(card.querySelectorAll(".dcard__words > *"), { y: 26, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.3);
          gsap.fromTo(card.querySelector(".dcard__drift"), { yPercent: 6 }, { yPercent: -6, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
    },
    { scope: root, dependencies: [ready, rtl], revertOnUpdate: true },
  );

  return (
    <section className="dcards sec" id="list" ref={root}>
      <SecHead index={index} label={d.list.eyebrow} lines={d.list.lines} />
      <ul className="dcards__grid" data-look={LOOK}>
        {d.items.map((it) => {
          const doctors = teamOf(locale, it.slug).length;
          return (
            <li key={it.slug}>
              <a className="dcard" href={`/${locale}/departments/${it.slug}`} {...carry}>
                <span className="dcard__obj" data-carry="" aria-hidden>
                  <span className="dcard__drift">
                    <Picture slug={it.slug} />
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
