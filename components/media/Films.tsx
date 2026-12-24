"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { Series } from "@/lib/media";
import { TEST_CLIPS } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Photo } from "../ui";
import { Icon } from "../icons";
import { FilmScreen } from "./FilmScreen";
import { motionOk, useMedia } from "./parts";

/* ===========================================================================
   The films, four beside each other, each framed as the brand guide frames
   RAH's videos: the white logo in the far top corner and the name plate at the
   foot, with its turquoise bar. Point at one and it plays, silently, inside the
   guide's safe line; press it and it opens full screen.
   =========================================================================== */
export function Films({
  index,
  id,
  latest,
  play,
}: {
  index: string;
  id: string;
  /** the overview: only the newest four, and the way to the rest */
  latest?: boolean;
  /** lets the page open a film by its slug */
  play?: React.RefObject<((slug: string) => void) | null>;
}) {
  const v = useMedia().videos;
  const { locale, ready } = useSite();
  const root = useRef<HTMLUListElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  // On the Videos page the films stand series by series, so one follows on from another.
  const items = useMemo(() => (latest ? v.items.slice(0, 4) : (Object.keys(v.series) as Series[]).flatMap((s) => v.items.filter((it) => it.series === s))), [v, latest]);

  useEffect(() => {
    if (play) play.current = (slug) => setOpen(items.findIndex((it) => it.slug === slug));
  }, [play, items]);

  // As on television: the picture comes up, the bar draws down, and the name slides out from behind it.
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".vf__card", root.current).forEach((el, i) => {
          const q = gsap.utils.selector(el);
          gsap
            .timeline({
              scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play none none reverse" },
              delay: matchMedia("(min-width: 1100px)").matches ? (i % 4) * 0.12 : 0,
              defaults: { ease: "expo.out" },
            })
            .from(el, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" }, 0)
            .from(q(".vf__logo"), { opacity: 0, duration: 0.6 }, 0.8)
            .from(q(".vf__bar"), { scaleY: 0, duration: 0.6, ease: "expo.inOut" }, 0.7)
            .from(q(".vf__name"), { "--shut": "100%", duration: 0.9, ease: "expo.inOut" }, 1);
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className="sec mvid mfilm" id={id}>
      <SecHead index={index} label={v.room.eyebrow} lines={v.room.lines}>
        {latest && (
          <a className="tlink mall" href={`/${locale}/media/videos`} data-reveal="">
            {v.all}
          </a>
        )}
      </SecHead>
      <ul className="vf" ref={root}>
        {items.map((it, i) => {
          const clip = TEST_CLIPS[it.slug];
          return (
            <li key={it.slug}>
              <article className="vf__card" onPointerEnter={(e) => e.pointerType === "mouse" && motionOk() && setHot(i)} onPointerLeave={() => setHot(null)}>
                <Photo src={clip.still} sizes="(max-width: 599px) 100vw, (max-width: 1099px) 46vw, 24vw" />
                {hot === i && open === null && (
                  <video className="vf__film" src={clip.src} muted loop autoPlay playsInline aria-hidden tabIndex={-1} onPlaying={(e) => (e.currentTarget.style.opacity = "1")} />
                )}
                <span className="vf__safe" aria-hidden />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="vf__logo" src="/brand/rah-lockup.svg" width={503} height={207} alt="" aria-hidden />
                <div className="vf__plate">
                  <span className="vf__bar" aria-hidden />
                  <div className="vf__name">
                    <h3>{it.title}</h3>
                    <p>
                      <Icon name="play" size={12} />
                      <span dir="ltr">{it.length}</span>
                      <span aria-hidden>·</span>
                      {v.series[it.series].name}
                    </p>
                  </div>
                </div>
                <button type="button" className="vf__hit" aria-haspopup="dialog" aria-label={`${v.play}: ${it.title}`} onClick={() => setOpen(i)} />
              </article>
            </li>
          );
        })}
      </ul>
      {open !== null && (
        <FilmScreen
          items={items}
          at={open}
          card={(i) => root.current!.children[i] as HTMLElement}
          onTurn={setOpen}
          onClose={() => {
            setHot(null);
            setOpen(null);
          }}
        />
      )}
    </section>
  );
}
