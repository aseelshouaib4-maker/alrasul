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

const Ctx = createContext<SiteCtx | null>(null);

export function SiteProvider({ locale, home = false, children }: { locale: Locale; home?: boolean; children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [ready, setReady] = useState(false);

  // Smooth scrolling, driven by GSAP's ticker so Lenis and ScrollTrigger stay in lockstep.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ lerp: LERP, wheelMultiplier: 0.9 });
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
      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      // Arriving from another page on an anchor ("/en#news"): glide to it once the page is ready.
      const hash = location.hash;
      if (hash.length > 1 && document.getElementById(hash.slice(1))) setTimeout(() => scrollTo(hash, { duration: 1.4 }), 450);
    } else {
      html.classList.add("is-loading");
      lenisRef.current?.stop();
    }
  }, [ready]);

  const scrollTo = useCallback(
    (target: number | string, opts?: { immediate?: boolean; duration?: number; onComplete?: () => void }) => {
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
