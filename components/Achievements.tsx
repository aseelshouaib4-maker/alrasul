"use client";

import { useRef } from "react";
import { gsap, useGSAP, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Arrow, Eyebrow, Lines } from "./ui";
import { CERTIFICATE_IMAGE } from "@/lib/testImages";
import CertFrame from "./CertFrame";

/**
 * Certificates hung like a small gallery wall. Each frame draws itself in as it
 * enters, then the certificate fades up inside it.
 * Certificate images: add `src` to each CertFrame when they're ready.
 */
export default function Achievements() {
  const { t } = useSite();
  const a = t.achievements;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".cert").forEach((cert, i) => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: cert, start: "top 88%", once: true },
            delay: (i % 4) * 0.12,
          });
          tl.fromTo(
            cert.querySelectorAll(".cert-frame__outer, .cert-frame__inner"),
            { strokeDashoffset: 1 },
            { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", stagger: 0.15 },
          )
            .fromTo(cert.querySelector(".cert-frame__paper"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 0.7)
            .fromTo(cert.querySelector(".cert-frame__tag"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, 1.1)
            .fromTo(cert.querySelector(".cert__caption"), { y: 16, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "expo.out" }, 0.9);
        });
      });
      // Desktop: a gentle parallax so the wall feels hung at different depths.
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        gsap.utils.toArray<HTMLElement>(".cert").forEach((cert, i) => {
          gsap.fromTo(
            cert,
            { y: i % 2 ? 60 : 20 },
            {
              y: i % 2 ? -20 : -40,
              ease: "none",
              scrollTrigger: { trigger: ".cert-wall", start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="ach sec tone-paper" id="achievements" ref={root}>
      <header className="sec__head">
        <div>
          <Eyebrow index="05">{a.eyebrow}</Eyebrow>
          <Lines lines={a.lines} className="h2" />
        </div>
        <a href="#" className="pill pill--ghost" data-reveal="">
          {a.all} <Arrow />
        </a>
      </header>

      <ul className="cert-wall">
        {a.items.map((it) => (
          <li className="cert" key={it.title}>
            <a href="#" className="cert__link">
              <CertFrame label={`${t.common.photo} · ${a.cert}`} src={CERTIFICATE_IMAGE} />
              <span className="cert__caption">
                <span className="cert__year">{it.year}</span>
                <span className="cert__title">{it.title}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
