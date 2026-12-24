"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { Video } from "@/lib/media";
import { TEST_CLIPS } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Photo } from "../ui";
import { FilmScreen } from "./FilmScreen";
import { Icon } from "../icons";
import { motionOk, useMedia } from "./parts";

/* ===========================================================================
   The films: a row of tall cards that scrolls sideways, by swipe, trackpad,
   drag or the arrows, and always settles with one card in the middle, which
   plays silently as a preview. Pressing any card opens its film full screen.
   =========================================================================== */
export function Reel({ items, jump }: { items: Video[]; jump?: React.RefObject<((slug: string) => void) | null> }) {
  const v = useMedia().videos;
  const { ready } = useSite();
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLUListElement>(null);
  const last = items.length - 1;
  const [at, setAt] = useState(Math.floor(last / 2)); // starts mid-row, so both sides are full
  const aim = useRef(at); // where the row is heading, so quick presses of an arrow add up
  const moved = useRef(false); // until someone moves the row, it keeps its starting card
  const [want, setWant] = useState(true);
  const [seen, setSeen] = useState(false);
  const [near, setNear] = useState(false);
  const [open, setOpen] = useState<number | null>(null); // the film showing full screen

  /** How far card `i` is from the middle of the row. */
  const off = (i: number) => {
    const b = box.current!.getBoundingClientRect();
    const c = box.current!.children[i].getBoundingClientRect();
    return c.left + c.width / 2 - (b.left + b.width / 2);
  };
  const closest = () => {
    const d = items.map((_, i) => Math.abs(off(i)));
    return d.indexOf(Math.min(...d));
  };
  const go = useCallback(
    (i: number, now = false) => {
      aim.current = Math.max(0, Math.min(last, i));
      box.current?.scrollBy({ left: off(aim.current), behavior: now || !motionOk() ? "instant" : "smooth" });
    },
    [last],
  );

  // The middle card holds its place when the row's width changes.
  useLayoutEffect(() => {
    const ro = new ResizeObserver(() => go(aim.current, true));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, [go]);

  useEffect(() => {
    if (!motionOk()) setWant(false);
    if (jump)
      jump.current = (slug) => {
        setWant(motionOk());
        go(items.findIndex((it) => it.slug === slug));
      };
    const el = box.current!;
    let raf = 0;
    let rest: ReturnType<typeof setTimeout>;
    const scrolled = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setAt(closest()));
      clearTimeout(rest);
      rest = setTimeout(() => {
        if (moved.current) aim.current = closest();
        else if (closest() !== aim.current) go(aim.current, true);
        if (!drag.current) delete el.dataset.drag;
      }, 160);
    };
    const touched = () => (moved.current = true);
    const ways = ["pointerdown", "touchstart", "wheel", "focusin"] as const;
    ways.forEach((w) => el.addEventListener(w, touched, { passive: true }));
    el.addEventListener("scroll", scrolled, { passive: true });
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    const soon = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "400px" });
    io.observe(el);
    soon.observe(el);
    return () => {
      ways.forEach((w) => el.removeEventListener(w, touched));
      el.removeEventListener("scroll", scrolled);
      cancelAnimationFrame(raf);
      clearTimeout(rest);
      io.disconnect();
      soon.disconnect();
    };
  }, [items, go, jump]);

  // Only the middle film plays, and only while the row is on screen.
  useEffect(() => {
    root.current!.querySelectorAll<HTMLVideoElement>(".rl__film").forEach((film) => {
      const i = Number(film.dataset.i);
      if (i === at && want && seen && open === null) film.play().catch((e: DOMException) => e.name === "NotAllowedError" && setWant(false));
      else film.pause();
    });
  }, [at, want, seen, near, open]);

  // A mouse can take hold of the row and pull it.
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const pulled = useRef(false);
  const grab = (e: React.PointerEvent) => {
    pulled.current = false;
    if (e.pointerType !== "mouse" || e.button) return;
    const el = box.current!;
    const d = { x: e.clientX, left: el.scrollLeft, moved: false };
    drag.current = d;
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - d.x;
      if (!d.moved && Math.abs(dx) < 7) return;
      d.moved = pulled.current = true;
      el.dataset.drag = "held";
      el.scrollLeft = d.left - dx;
    };
    const drop = (ev: PointerEvent) => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      drag.current = null;
      if (!d.moved) return;
      el.dataset.drag = "gliding"; // the snap stays off until the glide has ended
      const i = closest();
      const left = off(i);
      // A short pull still turns the row by one card.
      const pull = ev.clientX - d.x;
      go(i === at && Math.abs(left) > 40 ? i + (getComputedStyle(el).direction === "rtl" ? Math.sign(pull) : -Math.sign(pull)) : i);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
  };

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".rl", {
          y: 110,
          opacity: 0,
          duration: 1.2,
          ease: "expo.out",
          stagger: { each: 0.09, from: aim.current },
          scrollTrigger: { trigger: root.current, start: "top 80%", toggleActions: "play none none reverse" },
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <div className="reel" ref={root}>
      <ul className="reel__row" ref={box} data-lenis-prevent-horizontal="" onPointerDown={grab}>
        {items.map((it, i) => {
          const on = i === at;
          const clip = TEST_CLIPS[it.slug];
          return (
            <li key={it.slug} className="rl">
              <article className="rl__card" data-on={on} data-far={Math.abs(i - at) > 1}>
                <Photo src={clip.still} sizes="(max-width: 899px) 74vw, 26vw" />
                {near && Math.abs(i - at) <= 1 && (
                  <video
                    className="rl__film"
                    data-i={i}
                    src={clip.src}
                    muted
                    loop
                    playsInline
                    preload={on ? "auto" : "metadata"}
                    aria-hidden
                    tabIndex={-1}
                    onPlaying={(e) => (e.currentTarget.style.opacity = "1")}
                  />
                )}
                <p className="rl__top">
                  <span className="rl__tag">{v.series[it.series].name}</span>
                  <span className="rl__len" dir="ltr">
                    <Icon name="play" size={13} />
                    {it.length}
                  </span>
                </p>
                <div className="rl__foot">
                  <h3 className="rl__title">{it.title}</h3>
                </div>
                <button type="button" className="rl__hit" aria-haspopup="dialog" aria-label={`${v.play}: ${it.title}`} onClick={() => !pulled.current && setOpen(i)} />
              </article>
            </li>
          );
        })}
      </ul>
      <button type="button" className="srv__btn reel__go" data-side="start" aria-label={v.prev} disabled={at === 0} onClick={() => go(aim.current - 1)}>
        <Icon name="chevron-left" size={20} />
      </button>
      <button type="button" className="srv__btn reel__go" data-side="end" aria-label={v.next} disabled={at === last} onClick={() => go(aim.current + 1)}>
        <Icon name="chevron-right" size={20} />
      </button>
      {open !== null && (
        <FilmScreen
          items={items}
          at={open}
          card={(i) => box.current!.children[i] as HTMLElement}
          onTurn={(i) => {
            // The row follows behind the film, so closing lands on the right card.
            moved.current = true;
            go(i, true);
            setOpen(i);
          }}
          onClose={() => {
            box.current!.children[open].querySelector<HTMLElement>(".rl__hit")!.focus({ preventScroll: true });
            setOpen(null);
          }}
        />
      )}
    </div>
  );
}
