"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { CERTIFICATE_IMAGES } from "@/lib/testImages";
import { getLenis } from "@/lib/lenis";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";
import { SecHead, useAbout } from "./parts";

/**
 * 05 · Recognitions opens on its numbered header and the wall: certificates hung at different heights, as in a gallery, each in a
 * plain rectangle with its label under it. Each floats at its own depth. Any
 * one opens large in a dialog (Escape or the close button returns focus).
 */
function Wall() {
  const { t } = useSite();
  const a = useAbout();
  const w = a.recognitions.wall;
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(0);

  const show = (i: number) => {
    setOpen(i);
    dialog.current?.showModal();
    getLenis()?.stop();
  };
  const close = () => dialog.current?.close();

  return (
    <section className="wall sec" id="recognitions">
      <SecHead index="05" label={a.chapters[4].title} lines={w.lines} lead={a.recognitions.lead} />
      <ul className="wall__row">
        {w.items.map((it, i) => (
          <li className="wall__item" key={it.title} data-depth={[0.2, 0.7, 0.35, 0.9][i]}>
            <button type="button" className="wall__open" onClick={() => show(i)} aria-label={`${a.common.view}: ${it.title}`}>
              <span className="wall__mat" data-reveal="">
                <Image src={CERTIFICATE_IMAGES[i]} alt="" fill sizes="(max-width: 900px) 70vw, 20vw" />
              </span>
            </button>
            <div className="wall__label" data-reveal="">
              <span className="wall__year">{it.year}</span>
              <h3 className="wall__title">{it.title}</h3>
              <p className="wall__body">{it.body}</p>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        className="cert"
        ref={dialog}
        aria-labelledby="cert-title"
        onClose={() => getLenis()?.start()}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="cert__in">
          <div className="cert__mat">
            <Image src={CERTIFICATE_IMAGES[open]} alt={`${t.achievements.certAlt}: ${w.items[open].title}`} fill sizes="(max-width: 900px) 90vw, 40vw" />
          </div>
          <div className="cert__cap">
            <span className="wall__year">{w.items[open].year}</span>
            <p className="cert__title" id="cert-title">
              {w.items[open].title}
            </p>
            <p className="wall__body">{w.items[open].body}</p>
          </div>
          <button type="button" className="cert__close" onClick={close} aria-label={a.common.close}>
            <Icon name="close" size={22} />
          </button>
        </div>
      </dialog>
    </section>
  );
}

/**
 * Every recognition, year by year. On wide screens the year stays in view
 * beside its list. As each year arrives its rule draws out, its digits roll
 * up one after the other, and each row's hairline draws before its text rises
 * out from behind it.
 */
function Index() {
  const x = useAbout().recognitions.index;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".rix__group", root.current).forEach((g) => {
          gsap
            .timeline({ scrollTrigger: { trigger: g, start: "top 82%", toggleActions: "play none none reverse" } })
            .from(g.querySelector(".rix__rule"), { scaleX: 0, duration: 1.3, ease: "expo.inOut" })
            .from(g.querySelectorAll(".rix__digit"), { yPercent: 115, duration: 1.1, ease: "expo.out", stagger: 0.08 }, 0.2)
            .from(g.querySelectorAll(".rix__line"), { scaleX: 0, duration: 1.1, ease: "expo.inOut", stagger: 0.12 }, 0.35)
            .from(g.querySelectorAll(".rix__in"), { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.12 }, 0.55);
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="rix sec" ref={root}>
      <SecHead label={x.eyebrow} lines={x.lines} />
      <div className="rix__years">
        {x.years.map((y) => (
          <div className="rix__group" key={y.year}>
            <span className="rix__rule" aria-hidden />
            <h3 className="rix__year">
              <span className="sr-only">{y.year}</span>
              <span className="rix__digits" aria-hidden>
                {[...y.year].map((d, k) => (
                  <span className="rix__dm" key={k}>
                    <span className="rix__digit">{d}</span>
                  </span>
                ))}
              </span>
            </h3>
            <ul className="rix__list">
              {y.items.map((it) => (
                <li className="rix__row" key={it.title}>
                  <span className="rix__mask">
                    <span className="rix__in">
                      <span className="rix__title">{it.title}</span>
                      <span className="rix__body">{it.body}</span>
                    </span>
                  </span>
                  <span className="rix__line" aria-hidden />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/** 05 · Recognitions: the certificates on the wall, then every recognition year by year. */
export default function Recognitions() {
  return (
    <>
      <Wall />
      <Index />
    </>
  );
}
