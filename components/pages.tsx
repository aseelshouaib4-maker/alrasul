"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { gsap } from "@/lib/gsap";
import { cameBack, useSite } from "./SiteContext";
import { Icon } from "./icons";

/** The screens on which a section is one screen tall: the same as in app/frame.css. */
const FRAME = "(min-width: 1000px) and (min-height: 540px)";
const subscribe = (fn: () => void) => {
  const mq = matchMedia(FRAME);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};
export const useFramed = () =>
  useSyncExternalStore(
    subscribe,
    () => matchMedia(FRAME).matches,
    () => false,
  );

const WORDS = { en: { prev: "Previous", next: "Next", page: "Page" }, ar: { prev: "السابق", next: "التالي", page: "صفحة" } };

/**
 * A long list, shown a few at a time so that its section stays one screen tall
 * (client, 2026-12-30): two arrows turn it, and the next ones slide in from their side.
 * The last page is always a full one. Phones get the list whole (`paged` is false).
 *
 * `about` is what the list is showing (a filter, a search): when it changes, the list
 * starts again. `name` keeps the page for the way back from a page it led to.
 * `whole`: not this list; it is there to be read down, so its section is as long as it is.
 */
export function usePages(list: React.RefObject<HTMLElement | null>, n: number, per: number, { about = "", name, whole }: { about?: string; name?: string; whole?: boolean } = {}) {
  const framed = useFramed();
  const paged = framed && !whole;
  const [at, setAt] = useState({ about, page: 0 });
  const pages = Math.ceil(n / per);
  const page = at.about === about ? Math.min(at.page, Math.max(0, pages - 1)) : 0;
  const start = paged ? Math.min(page * per, Math.max(0, n - per)) : 0;
  const end = paged ? Math.min(n, start + per) : n;

  const key = () => `page:${location.pathname}:${name}`;
  useEffect(() => {
    const last = name && cameBack() && sessionStorage.getItem(key());
    if (last) setAt(JSON.parse(last));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const show = (to: number) => {
    const next = { about, page: Math.max(0, Math.min(pages - 1, to)) };
    if (name) sessionStorage.setItem(key(), JSON.stringify(next));
    setAt(next);
  };

  const busy = useRef(false);
  const turn = (to: number) => {
    const el = list.current;
    if (busy.current || to === page || to < 0 || to >= pages) return;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return show(to);
    busy.current = true;
    const way = (to > page ? 1 : -1) * (document.documentElement.dir === "rtl" ? -1 : 1);
    gsap.to(el, {
      x: -48 * way,
      autoAlpha: 0,
      duration: 0.28,
      ease: "power2.in",
      onComplete: () => {
        show(to);
        busy.current = false;
        gsap.fromTo(el, { x: 72 * way, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.9, ease: "expo.out", clearProps: "transform,opacity,visibility" });
      },
    });
  };

  return { paged, page, pages, start, end, turn, show };
}

/** The arrows of a list shown a few at a time, and where it stands. */
export function Pager({ of, className = "" }: { of: ReturnType<typeof usePages>; className?: string }) {
  const { locale } = useSite();
  const t = WORDS[locale];
  const box = useRef<HTMLDivElement>(null);
  if (!of.paged || of.pages < 2) return null;
  const go = (to: number) => {
    of.turn(to);
    // An arrow that has come to its end cannot keep the focus: it passes to the other.
    if (document.activeElement && box.current?.contains(document.activeElement) && (to <= 0 || to >= of.pages - 1))
      box.current.querySelectorAll("button")[to <= 0 ? 1 : 0].focus({ preventScroll: true });
  };
  return (
    <div className={`pager ${className}`} ref={box}>
      <button type="button" className="srv__btn" aria-label={t.prev} disabled={of.page === 0} onClick={() => go(of.page - 1)}>
        <Icon name="chevron-left" size={22} />
      </button>
      <p className="pager__at" aria-live="polite">
        <span className="sr-only">{t.page} </span>
        <b>{of.page + 1}</b> / {of.pages}
      </p>
      <button type="button" className="srv__btn" aria-label={t.next} disabled={of.page === of.pages - 1} onClick={() => go(of.page + 1)}>
        <Icon name="chevron-right" size={22} />
      </button>
    </div>
  );
}
