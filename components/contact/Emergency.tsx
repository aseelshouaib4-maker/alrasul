"use client";

import { useRef } from "react";
import { contactDictionaries, DIRECTIONS, PHONE } from "@/lib/contact";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta } from "../ui";
import { Tel } from "./Info";

/** NOT PICKED YET (option E1): the emergency number on a card over the banner's foot, the first thing seen. */
export function Emergency() {
  const { locale, ready } = useSite();
  const c = contactDictionaries[locale].em;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.from(".emg__card", { y: 60, autoAlpha: 0, duration: 1.2, ease: "expo.out", delay: 0.5 });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="emg" id="emergency" ref={root}>
      <div className="emg__card">
        <div>
          <BrandLabel as="h2">{c.label}</BrandLabel>
          <p className="emg__line">{c.line}</p>
        </div>
        <p className="emg__no">
          <Tel n={PHONE} />
        </p>
        <div className="emg__acts">
          <Cta reveal="none" href={`tel:${PHONE.tel}`}>
            {c.call}
          </Cta>
          <a className="tlink" href={DIRECTIONS} target="_blank" rel="noopener noreferrer">
            {c.go}
          </a>
        </div>
      </div>
    </section>
  );
}
