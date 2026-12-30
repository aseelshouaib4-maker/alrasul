"use client";

import { useRef } from "react";
import { CLINICS, contactDictionaries, DIRECTIONS, EMAIL, PHONE } from "@/lib/contact";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { MAP } from "@/lib/map";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Cta } from "../ui";

export const Tel = ({ n }: { n: { label: string; tel: string } }) => (
  <a href={`tel:${n.tel}`}>
    <bdi dir="ltr">{n.label}</bdi>
  </a>
);

/**
 * 01 · The map runs across the screen, white streets on the brand's light blue,
 * and the ways to reach the hospital stand on a white card before it, every
 * detail in one size. The streets are drawn from OpenStreetMap data kept in
 * lib/map.ts, so no map service is asked and no cookie is set.
 */
export function Info() {
  const { locale } = useSite();
  const c = contactDictionaries[locale].info;
  const root = useRef<HTMLElement>(null);

  // The streets settle, the pin drops on the hospital; then the map moves slower than the card.
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const q = gsap.utils.selector(root);
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top 75%", toggleActions: "play none none reverse" } })
          .from(q(".cmap__zoom"), { scale: 1.22, duration: 2.2, ease: "expo.out" }, 0)
          .from(q(".cmap__site"), { autoAlpha: 0, duration: 0.8 }, 0.5)
          .from(q(".cmap__pin"), { y: -70, autoAlpha: 0, duration: 0.9, ease: "bounce.out" }, 0.7);
        gsap.fromTo(q(".cmap__sheet"), { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: root },
  );

  return (
    <section className="inf" id="info" ref={root}>
      <div className="cmap" id="map" dir="ltr">
        <div className="cmap__sheet">
          <div className="cmap__zoom">
            <svg viewBox="-430 -430 860 860" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${c.region}. ${c.place}`}>
              <path d={MAP.local} strokeWidth="3" />
              <path d={MAP.links} strokeWidth="6" />
              <path d={MAP.mid} strokeWidth="7" />
              <path d={MAP.main} strokeWidth="13" />
              <path className="cmap__site" d={MAP.site} />
            </svg>
          </div>
          <svg className="cmap__pin" viewBox="0 0 36 46" aria-hidden>
            <path fillRule="evenodd" d="M18 0a18 18 0 0 1 18 18c0 11-11 21-18 28C11 39 0 29 0 18A18 18 0 0 1 18 0Zm0 11.5a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Z" />
          </svg>
        </div>
        <a className="cmap__credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
          © OpenStreetMap
        </a>
      </div>
      <div className="inf__card" data-reveal="">
        <SecHead index="01" label={c.label} lines={[c.title]} />
        <dl>
          <div>
            <dt>{c.main}</dt>
            <dd>
              <Tel n={PHONE} />
            </dd>
          </div>
          <div>
            <dt>{c.clinics}</dt>
            <dd>
              <Tel n={CLINICS} />
            </dd>
          </div>
          <div>
            <dt>{c.email}</dt>
            <dd>
              <a href={`mailto:${EMAIL}`}>
                <bdi dir="ltr">{EMAIL}</bdi>
              </a>
            </dd>
          </div>
          <div>
            <dt>{c.address}</dt>
            <dd>{c.place}</dd>
          </div>
        </dl>
        <Cta href={DIRECTIONS} target="_blank" rel="noopener noreferrer">
          {c.go}
        </Cta>
      </div>
    </section>
  );
}
