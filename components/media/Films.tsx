"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { Series } from "@/lib/media";
import { TEST_CLIPS } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Cta, Photo } from "../ui";
import { Icon } from "../icons";
import { Pager, usePages } from "../pages";
import { FilmScreen } from "./FilmScreen";
import { motionOk, useMedia } from "./parts";
import { startAt } from "../frames";

/* ===========================================================================
   The films, two beside each other, each framed as the brand guide frames RAH's
   videos (client, 2026-12-26): a wide picture, the dashed safe line, and the
   name on a white plate with its turquoise bar. The guide's logo is left out at
   the client's request. Point at one and it plays, silently; press it and it
   opens full screen.
   =========================================================================== */
/**
 * Which design the cards wear. The three before it are kept, all of them four
 * upright cards in a row: "box", the name in a small white box beside a play
 * button; "corner", the name on the picture and a play button in a cut corner;
 * "frame", the guide's plate and logo, with the safe line only while pointed at.
 */
const CARD = "safe" as "safe" | "box" | "corner" | "frame";

/** "Show more" stands under the films and brings in more on the same page (client, 2026-12-26). `false`: a link beside the title, to the Videos page. */
const MORE_HERE: boolean = true;
/** How many "safe" films stand beside each other: 2, or 3 as they were for a while. */
const ROW = 2 as 2 | 3;
/** How many stand there at first, and how many each press adds. */
const STEP = CARD === "safe" && ROW === 3 ? 3 : 4;

export function Films({
  index,
  id,
  latest,
  play,
}: {
  index: string;
  id: string;
  /** the overview: only the newest few, and the way to the rest */
  latest?: boolean;
  /** lets the page open a film by its slug */
  play?: React.RefObject<((slug: string) => void) | null>;
}) {
  const m = useMedia();
  const v = m.videos;
  const { locale, ready } = useSite();
  const root = useRef<HTMLUListElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [shown, setShown] = useState(STEP);
  const revealed = useRef(new Set<Element>());
  const toFocus = useRef<number | null>(null);
  const more = useRef<HTMLDivElement>(null);
  const stood = useRef<number | null>(null);
  // On the Videos page the films stand series by series, so one follows on from another.
  const items = useMemo(() => (latest ? v.items.slice(0, shown) : (Object.keys(v.series) as Series[]).flatMap((s) => v.items.filter((it) => it.series === s))), [v, latest, shown]);

  // The films follow one another down the page (client, 2026-12-30). Without `whole` four stand there at a time, and are turned.
  const pages = usePages(root, items.length, STEP, { whole: true });
  const from = !pages.paged ? 0 : latest ? Math.max(0, items.length - STEP) : pages.start;
  const to = pages.paged ? from + STEP : items.length;
  const { show } = pages;
  useEffect(() => {
    if (open !== null && open >= 0 && !latest) show(Math.floor(open / STEP));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (play) play.current = (slug) => setOpen(items.findIndex((it) => it.slug === slug));
  }, [play, items]);

  // "Show less" closes the rows above the button: the button stays under the pointer, and the page moves instead.
  useLayoutEffect(() => {
    if (stood.current === null || !more.current) return;
    window.scrollBy({ top: more.current.getBoundingClientRect().top - stood.current, behavior: "instant" });
    stood.current = null;
  }, [shown]);

  // The page has another height: everything below reveals from its new place. A keyboard goes on from the first new film.
  const was = useRef(shown);
  useEffect(() => {
    if (was.current === shown) return;
    was.current = shown;
    ScrollTrigger.getAll().forEach((t) => t.trigger && !t.trigger.isConnected && t.kill());
    ScrollTrigger.refresh();
    if (toFocus.current !== null) root.current?.children[toFocus.current - from]?.querySelector<HTMLButtonElement>(".vf__hit")?.focus({ preventScroll: true });
    toFocus.current = null;
  }, [shown]);

  // The picture comes up, then the name rises onto it and the play button grows in.
  useGSAP(
    () => {
      if (!ready) return;
      const done = revealed.current;
      const cards = gsap.utils.toArray<HTMLElement>(".vf__card", root.current).filter((el) => !done.has(el));
      cards.forEach((el) => done.add(el));
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        cards.forEach((el, i) => {
          const q = gsap.utils.selector(el);
          const tl = gsap
            .timeline({
              scrollTrigger: { trigger: el, start: startAt(85), toggleActions: "play none none reverse" },
              delay: matchMedia(CARD === "safe" ? "(min-width: 900px)" : "(min-width: 1100px)").matches ? (i % (CARD === "safe" ? ROW : 4)) * 0.12 : 0,
              defaults: { ease: "expo.out" },
            })
            .from(el, { clipPath: "inset(100% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut" }, 0);
          if (CARD === "box")
            tl.from(q(".vf__box"), { yPercent: 40, opacity: 0, duration: 0.9 }, 0.75).from(q(".vf__box .vf__go"), { scale: 0, duration: 0.7, ease: "back.out(1.7)" }, 0.95);
          else if (CARD === "corner")
            tl.from(q(".vf__label > *"), { y: 22, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.7).from(q(".vf__cut"), { scale: 0, duration: 0.8, ease: "back.out(1.6)" }, 0.8);
          else
            tl.from(q(".vf__bar"), { scaleY: 0, duration: 0.6, ease: "expo.inOut" }, 0.7)
              .from(q(CARD === "safe" ? ".vf__safe" : ".vf__logo"), { opacity: 0, duration: 0.6 }, 0.8)
              .from(q(".vf__name"), { "--shut": "100%", duration: 0.9, ease: "expo.inOut" }, 1);
        });
      });
      return () => done.clear();
    },
    { scope: root, dependencies: [ready, items.length, from, to] },
  );

  return (
    <section className={`sec mvid mfilm${latest && MORE_HERE ? " mfilm--more" : ""}`} id={id}>
      <SecHead index={index} label={v.room.eyebrow} lines={v.room.lines}>
        {latest && !MORE_HERE && (
          <a className="tlink mall" href={`/${locale}/media/videos`} data-reveal="">
            {v.all}
          </a>
        )}
        {!latest && <Pager of={pages} />}
      </SecHead>
      <ul className={CARD === "frame" ? "vf" : CARD === "safe" ? `vf vf--safe${ROW === 3 ? " vf--three" : ""}` : `vf vf--big vf--${CARD}`} ref={root}>
        {items.map((it, i) => {
          if (i < from || i >= to) return null;
          const clip = TEST_CLIPS[it.slug];
          return (
            <li key={it.slug}>
              <article className="vf__card" onPointerEnter={(e) => e.pointerType === "mouse" && motionOk() && setHot(i)} onPointerLeave={() => setHot(null)}>
                <Photo src={clip.still} sizes={CARD === "safe" ? "(max-width: 599px) 100vw, 46vw" : "(max-width: 599px) 100vw, (max-width: 1099px) 46vw, 24vw"} />
                {hot === i && open === null && (
                  <video className="vf__film" src={clip.src} muted loop autoPlay playsInline aria-hidden tabIndex={-1} onPlaying={(e) => (e.currentTarget.style.opacity = "1")} />
                )}
                {CARD === "box" ? (
                  <div className="vf__box">
                    <div>
                      <h3>{it.title}</h3>
                      <p>
                        <span dir="ltr">{it.length}</span>
                        <span aria-hidden>·</span>
                        {v.series[it.series].name}
                      </p>
                    </div>
                    <span className="vf__go" aria-hidden>
                      <Icon name="play" size={14} />
                    </span>
                  </div>
                ) : CARD === "corner" ? (
                  <>
                    <div className="vf__label">
                      <h3>{it.title}</h3>
                      <p dir="ltr">{it.length}</p>
                    </div>
                    <span className="vf__cut" aria-hidden>
                      <span className="vf__go">
                        <Icon name="play" size={18} />
                      </span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="vf__safe" aria-hidden />
                    {CARD === "frame" && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="vf__logo" src="/brand/rah-lockup.svg" width={503} height={207} alt="" aria-hidden />
                    )}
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
                  </>
                )}
                <button type="button" className="vf__hit" aria-haspopup="dialog" aria-label={`${v.play}: ${it.title}`} onClick={() => setOpen(i)} />
              </article>
            </li>
          );
        })}
      </ul>
      {latest && MORE_HERE && (
        <>
          <p className="sr-only" aria-live="polite">
            {shown > STEP && m.common.count(items.length, v.items.length)}
          </p>
          {v.items.length > STEP && (
            <div className="vf__more" ref={more}>
              <Cta
                type="button"
                onClick={(e: React.MouseEvent) => {
                  if (items.length < v.items.length) {
                    if (e.detail === 0) toFocus.current = items.length;
                    setShown(items.length + STEP);
                  } else {
                    stood.current = more.current!.getBoundingClientRect().top;
                    setShown(STEP);
                  }
                }}
              >
                {items.length < v.items.length ? v.more : v.less}
              </Cta>
            </div>
          )}
        </>
      )}
      {open !== null && (
        <FilmScreen
          items={items}
          at={open}
          card={(i) => (root.current!.children[i - from] ?? root.current!.firstElementChild) as HTMLElement}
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
