"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { dictionaries, siteHref, type Dict, type Locale } from "@/lib/content";
import { setLenis, LERP } from "@/lib/lenis";

type SiteCtx = {
  locale: Locale;
  t: Dict;
  rtl: boolean;
  /** true on the homepage, whose sections the "#…" links point at */
  home: boolean;
  /** turns a link from the copy into a real address on this page */
  href: (h: string) => string;
  ready: boolean;
  setReady: (v: boolean) => void;
  scrollTo: (target: number | string, opts?: { immediate?: boolean; duration?: number; onComplete?: () => void }) => void;
};

/**
 * Where you were on each page of this visit, so Back returns to the same place
 * and not to the top. Back comes in two ways: the page loads again (the browser
 * says so), or it changes in place (a popstate just before).
 */
const spot = () => `scroll:${location.pathname}${location.search}`;
let loaded = false;
let popped: string | null = null;
if (typeof window !== "undefined") addEventListener("popstate", () => (popped = spot()));

/** Whether this page was come back to. To be asked as the page mounts, before the place is taken up. */
export function cameBack() {
  const reloaded = !loaded && (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type === "back_forward";
  return reloaded || popped === spot();
}

function placeToReturnTo() {
  const back = cameBack();
  loaded = true;
  popped = null;
  return back ? Number(sessionStorage.getItem(spot())) || 0 : 0;
}

const Ctx = createContext<SiteCtx | null>(null);

export function SiteProvider({ locale, home = false, children }: { locale: Locale; home?: boolean; children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [ready, setReady] = useState(false);
  const returnTo = useRef<number | null>(null);

  // Smooth scrolling, driven by GSAP's ticker so Lenis and ScrollTrigger stay in lockstep.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    returnTo.current ??= placeToReturnTo();
    window.scrollTo(0, returnTo.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: LERP });
    lenisRef.current = lenis;
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.stop();

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, []);

  // Scroll is locked until the preloader hands over to the hero.
  useEffect(() => {
    const html = document.documentElement;
    if (ready) {
      html.classList.remove("is-loading");
      lenisRef.current?.start();
      const back = returnTo.current;
      document.fonts?.ready.then(() => {
        ScrollTrigger.refresh();
        // The page has its full height now: settle on the exact place, behind the curtain.
        if (back) {
          window.scrollTo(0, back);
          lenisRef.current?.scrollTo(back, { immediate: true, force: true });
        }
      });
      // Arriving from another page on an anchor ("/en#news"): glide to it once the page is ready.
      const hash = location.hash;
      if (!back && hash.length > 1 && document.getElementById(hash.slice(1))) setTimeout(() => scrollTo(hash, { duration: 1.4 }), 450);
    } else {
      html.classList.add("is-loading");
      lenisRef.current?.stop();
    }
  }, [ready]);

  // Keep the place for the way back, from the moment the page can be scrolled.
  useEffect(() => {
    if (!ready) return;
    const key = spot();
    let y = returnTo.current || window.scrollY;
    const track = () => (y = window.scrollY);
    const save = () => sessionStorage.setItem(key, String(Math.round(y)));
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("pagehide", save);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [ready]);

  const scrollTo = useCallback(
    (to: number | string, opts?: { immediate?: boolean; duration?: number; onComplete?: () => void }) => {
      // The booking form stands in the homepage's fixed hero, which the page slides
      // over: it is in view at the top (where the hero's foot meets the screen's, if
      // the hero is the taller), and covered anywhere further down.
      const hero = document.getElementById("top");
      const target = to === "#book" ? Math.max(0, (hero?.offsetHeight ?? 0) - window.innerHeight) : to;
      const lenis = lenisRef.current;
      if (lenis) {
        // Lenis skips the first native scroll event after one of its own glides, so a
        // jump made outside it (keyboard, scrollbar, anchor) can leave it out of date.
        if (lenis.isScrolling !== "smooth") lenis.animatedScroll = lenis.targetScroll = lenis.actualScroll;
        lenis.scrollTo(target, {
          duration: opts?.immediate ? 0 : (opts?.duration ?? 1.6),
          immediate: opts?.immediate,
          force: true,
          onComplete: opts?.onComplete,
        });
        return;
      }
      if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
      else document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
      opts?.onComplete?.();
    },
    [],
  );

  const value = useMemo<SiteCtx>(
    () => ({
      locale,
      t: dictionaries[locale],
      rtl: locale === "ar",
      home,
      href: (h: string) => siteHref(h, locale, home),
      ready,
      setReady,
      scrollTo,
    }),
    [locale, home, ready, scrollTo],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSite() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSite must be used inside SiteProvider");
  return v;
}
