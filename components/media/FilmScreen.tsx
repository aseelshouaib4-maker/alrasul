"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";
import type { Video } from "@/lib/media";
import { TEST_CLIPS } from "@/lib/testImages";
import { Icon } from "../icons";
import { motionOk, useMedia } from "./parts";

const IDLE = 3000; // ms without a move before the controls step away
const SKIP = 5; // seconds, for the arrow keys
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ===========================================================================
   A film, full screen. It grows out of the card that was pressed and closes
   back into it. While it plays the picture is alone; any move brings back the
   title and the controls. A native dialog, so the keyboard stays inside it.
   =========================================================================== */
export function FilmScreen({
  items,
  at,
  card,
  onTurn,
  onClose,
}: {
  items: Video[];
  at: number;
  /** the card of film `i`, which the picture grows from and closes into */
  card: (i: number) => HTMLElement;
  onTurn: (i: number) => void;
  onClose: () => void;
}) {
  const v = useMedia().videos;
  const it = items[at];
  const clip = TEST_CLIPS[it.slug];
  const box = useRef<HTMLDialogElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const seek = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const leaving = useRef(false);
  const shown = useRef(true); // were the controls up when the finger came down?
  const [playing, setPlaying] = useState(true);
  const [idle, setIdle] = useState(false);
  const [full, setFull] = useState(false);
  const [canFull, setCanFull] = useState(false);
  const [sec, setSec] = useState(0);
  const [len, setLen] = useState(0);

  /** Where the frame and the picture stand when they cover just the card. */
  const small = (i: number) => {
    const c = card(i).getBoundingClientRect();
    const b = box.current!.getBoundingClientRect();
    const f = film.current!;
    const ratio = (f.videoWidth || 16) / (f.videoHeight || 9);
    const whole = getComputedStyle(f).objectFit === "contain";
    const w = whole ? Math.min(b.width, b.height * ratio) : b.width;
    const h = whole ? Math.min(b.height, b.width / ratio) : b.height;
    return {
      frame: { clipPath: `inset(${c.top}px ${b.width - c.right}px ${b.height - c.bottom}px ${c.left}px)` },
      picture: { x: c.left + c.width / 2 - b.width / 2, y: c.top + c.height / 2 - b.height / 2, scale: Math.max(c.width / w, c.height / h) },
    };
  };

  // Open: the card grows until it is the screen, then the controls come up.
  useLayoutEffect(() => {
    const d = box.current!;
    const root = document.documentElement;
    d.showModal();
    d.querySelector<HTMLElement>(".fs__b--play")!.focus();
    setCanFull(document.fullscreenEnabled);
    // The page's scrollbar goes, its width kept so nothing behind shifts.
    root.style.paddingRight = `${window.innerWidth - root.clientWidth}px`;
    getLenis()?.stop();
    root.style.overflow = "hidden";
    const tl = gsap.timeline();
    if (motionOk()) {
      const s = small(at);
      const go = { duration: 0.95, ease: "expo.inOut" };
      tl.fromTo(d, s.frame, { clipPath: "inset(0px 0px 0px 0px)", ...go, clearProps: "clipPath" }, 0)
        .fromTo(film.current, s.picture, { x: 0, y: 0, scale: 1, ...go, clearProps: "transform" }, 0)
        .from(".fs__x, .fs__foot", { opacity: 0, duration: 0.5, clearProps: "opacity" }, 0.75);
    }
    return () => {
      tl.revert();
      root.style.paddingRight = root.style.overflow = "";
      getLenis()?.start();
      d.close();
    };
    // Only on opening: changing film inside keeps the screen as it is.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = () => {
    if (leaving.current) return;
    leaving.current = true;
    film.current!.pause();
    const done = () => {
      box.current!.close(); // first, so the page can take the keyboard back
      onClose();
    };
    const out = async () => {
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      if (!motionOk()) return done();
      const s = small(at);
      const go = { duration: 0.7, ease: "expo.inOut" };
      gsap
        .timeline({ onComplete: done })
        .to(".fs__x, .fs__foot", { opacity: 0, duration: 0.2 }, 0)
        .fromTo(box.current, { clipPath: "inset(0px 0px 0px 0px)" }, { ...s.frame, ...go }, 0)
        .to(film.current, { ...s.picture, ...go }, 0);
    };
    out();
  };

  const toggle = () => {
    const f = film.current!;
    if (f.paused) f.play().catch(() => {});
    else f.pause();
  };
  const draw = useCallback(() => {
    const f = film.current;
    if (!f?.duration || !seek.current) return;
    const p = (f.currentTime / f.duration) * 100;
    seek.current.value = String(p);
    seek.current.style.setProperty("--p", `${p}%`);
    setSec(Math.floor(f.currentTime));
  }, []);
  const jump = (to: number) => {
    const f = film.current!;
    if (!f.duration) return;
    f.currentTime = Math.max(0, Math.min(f.duration, to));
    draw();
  };

  useEffect(() => {
    film.current!.play().catch((e: DOMException) => e.name === "NotAllowedError" && setPlaying(false));
  }, [at]);

  useEffect(() => {
    if (!playing) return;
    gsap.ticker.add(draw);
    return () => gsap.ticker.remove(draw);
  }, [playing, draw]);

  // Any move shows the controls; they go again once the film is left to play.
  const wake = useCallback(() => {
    setIdle(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setIdle(true), IDLE);
  }, []);
  useEffect(() => {
    wake();
    return () => clearTimeout(timer.current);
  }, [wake, at, playing]);

  useEffect(() => {
    const changed = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", changed);
    return () => document.removeEventListener("fullscreenchange", changed);
  }, []);

  const turn = (i: number) => {
    setSec(0);
    setLen(0);
    seek.current!.value = "0";
    seek.current!.style.setProperty("--p", "0%");
    onTurn(i);
  };

  return (
    <dialog
      className="fs"
      ref={box}
      aria-labelledby="fs-t"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        wake();
        const step = { ArrowRight: SKIP, ArrowLeft: -SKIP }[e.key];
        if (step) {
          e.preventDefault();
          jump(film.current!.currentTime + step);
        } else if (e.key === " " && !(e.target instanceof HTMLButtonElement)) {
          e.preventDefault();
          toggle();
        }
      }}
    >
      <div
        className="fs__in"
        ref={inner}
        data-idle={idle && playing}
        onPointerMove={wake}
        onPointerDown={() => {
          shown.current = !(idle && playing);
          wake();
        }}
      >
        <video
          key={it.slug}
          ref={film}
          className="fs__film"
          src={clip.src}
          poster={clip.still}
          playsInline
          onClick={(e) => {
            // A tap first brings the controls back; the next one pauses.
            if ((e.nativeEvent as PointerEvent).pointerType !== "touch" || shown.current) toggle();
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onLoadedMetadata={(e) => setLen(e.currentTarget.duration)}
        />
        <button type="button" className="fs__x" aria-label={v.close} onClick={close}>
          <Icon name="close" size={22} />
        </button>
        <div className="fs__foot">
          <p className="fs__series">{v.series[it.series].name}</p>
          <h2 className="fs__title" id="fs-t" aria-live="polite">
            {it.title}
          </h2>
          <input
            className="fs__seek"
            ref={seek}
            type="range"
            dir="ltr"
            min={0}
            max={100}
            step="any"
            defaultValue={0}
            aria-label={v.seek}
            aria-valuetext={`${clock(sec)} / ${clock(len)}`}
            onChange={(e) => jump((Number(e.target.value) / 100) * len)}
          />
          <div className="fs__bar">
            <button type="button" className="fs__b fs__b--play" aria-label={playing ? v.pause : v.play} onClick={toggle}>
              <Icon name={playing ? "pause" : "play"} size={20} />
            </button>
            <span className="fs__time" dir="ltr">
              {len > 0 && `${clock(sec)} / ${clock(len)}`}
            </span>
            <button type="button" className="fs__b" data-turn="" aria-label={v.prev} disabled={at === 0} onClick={() => turn(at - 1)}>
              <Icon name="chevron-left" size={24} />
            </button>
            <button type="button" className="fs__b" data-turn="" aria-label={v.next} disabled={at === items.length - 1} onClick={() => turn(at + 1)}>
              <Icon name="chevron-right" size={24} />
            </button>
            {canFull && (
              <button
                type="button"
                className="fs__b"
                aria-label={full ? v.unfull : v.full}
                onClick={() => (full ? document.exitFullscreen() : inner.current!.requestFullscreen()).catch(() => setCanFull(false))}
              >
                <Icon name={full ? "shrink" : "expand"} size={20} />
              </button>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
