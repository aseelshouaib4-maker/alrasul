"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Arrow } from "./ui";
import { Burger, Chevron, Close } from "./icons";

export default function Header() {
  const { t, locale, scrollTo, ready } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState(0);
  const hdr = useRef<HTMLElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  const holdRef = useRef(false); // keep the bar visible while the menu is open
  holdRef.current = menuOpen;

  // Intro: the bar drops in as the preloader hands over.
  useGSAP(
    () => {
      if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(bar.current, { yPercent: -150, autoAlpha: 0, duration: 1.3, ease: "expo.out", delay: 0.45 });
      gsap.from(".nav__link, .nav__actions > *", {
        y: -14,
        autoAlpha: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.04,
        delay: 0.7,
      });
    },
    { dependencies: [ready], scope: hdr },
  );

  // Hide on scroll down, reveal on scroll up; highlight the item for the section in view.
  useGSAP(() => {
    const el = hdr.current!;
    const hide = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        if (holdRef.current) return;
        const down = self.direction === 1 && self.scroll() > 200;
        el.dataset.hidden = String(down);
        const focused = document.activeElement as HTMLElement | null;
        if (down && focused && el.contains(focused)) focused.blur();
        gsap.to(el, { yPercent: down ? -160 : 0, duration: 0.7, ease: "power3.out", overwrite: true });
      },
    });
    const spies = t.nav.items.flatMap((it, i) => {
      const target = it.href.length > 1 ? document.querySelector(it.href) : null;
      if (!target) return [];
      return ScrollTrigger.create({
        trigger: target,
        start: "top 45%",
        end: "bottom 45%",
        refreshPriority: -1, // measure after the sections' pins add their spacing
        onToggle: (self) => self.isActive && setActive(i),
      });
    });
    return () => {
      hide.kill();
      spies.forEach((s) => s.kill());
    };
  }, []);

  // Collapse the links into the burger whenever they don't fit (depends on
  // language and viewport, so it's measured rather than hard-coded).
  // (The bar hugs its content, so compare what the links need with the room the
  // header has; scrollWidth would also count the hidden dropdowns.)
  useEffect(() => {
    const el = bar.current!;
    const room = hdr.current!;
    const check = () => {
      el.classList.remove("nav__bar--compact");
      const links = el.querySelector<HTMLElement>(".nav__links")!;
      const actions = el.querySelector<HTMLElement>(".nav__actions")!;
      const cs = getComputedStyle(el);
      const need =
        links.scrollWidth +
        actions.offsetWidth +
        parseFloat(cs.columnGap || "0") +
        parseFloat(cs.paddingLeft) +
        parseFloat(cs.paddingRight);
      el.classList.toggle("nav__bar--compact", need > room.clientWidth);
    };
    const ro = new ResizeObserver(check);
    ro.observe(room);
    document.fonts?.ready.then(check);
    return () => ro.disconnect();
  }, []);

  // Full-screen menu (small screens): opens as an iris from the burger.
  const { contextSafe } = useGSAP({ scope: menu });
  const toggleMenu = contextSafe((next: boolean) => {
    const el = menu.current!;
    const r = burger.current!.getBoundingClientRect();
    const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    menuTl.current?.kill();
    setMenuOpen(next);
    if (next) {
      menuTl.current = gsap
        .timeline()
        .set(el, { visibility: "visible", clipPath: `circle(0px at ${at})` })
        .to(el, { clipPath: `circle(150vmax at ${at})`, duration: 1, ease: "expo.inOut" })
        .fromTo(".menu__link .mask__in", { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.05 }, 0.35)
        .fromTo(".menu__aside > *", { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.5);
    } else {
      menuTl.current = gsap
        .timeline()
        .to(el, { clipPath: `circle(0px at ${at})`, duration: 0.8, ease: "expo.inOut" })
        .set(el, { visibility: "hidden" });
    }
  });

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    if (menuOpen) toggleMenu(false);
    if (href.startsWith("#") && href.length > 1) setTimeout(() => scrollTo(href), menuOpen ? 450 : 0);
  };

  const otherLocale = locale === "en" ? "ar" : "en";

  return (
    <>
      <header className="nav" ref={hdr}>
        <div className="nav__bar" ref={bar}>
          <ul className="nav__links">
            {t.nav.items.map((it, i) => (
              <li className="nav__item" key={it.label}>
                <a
                  className="nav__link"
                  href={it.href}
                  aria-current={active === i ? "true" : undefined}
                  aria-haspopup={it.children.length ? "true" : undefined}
                  onClick={(e) => go(e, it.href)}
                >
                  {it.label}
                  {it.children.length > 0 && <Chevron className="nav__chev" />}
                </a>
                {it.children.length > 0 && (
                  <div className="nav__drop">
                    <ul>
                      {it.children.map((c) => (
                        <li key={c.label}>
                          <a href={c.href} onClick={(e) => go(e, c.href)}>
                            {c.label}
                            <Arrow />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            ))}
          </ul>

          <div className="nav__actions">
            <a className="nav__lang" href={`/${otherLocale}`} lang={otherLocale} aria-label={t.nav.lang}>
              {t.nav.langCode}
            </a>
            <button
              ref={burger}
              className="nav__icon nav__burger"
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => toggleMenu(!menuOpen)}
            >
              {menuOpen ? <Close /> : <Burger />}
            </button>
          </div>
        </div>
      </header>

      <div className="menu" id="site-menu" ref={menu} aria-hidden={!menuOpen}>
        <nav className="menu__nav">
          {t.nav.items.map((l, i) => (
            <a key={l.label} className="menu__link" href={l.href} onClick={(e) => go(e, l.href)}>
              <span className="menu__idx">{String(i + 1).padStart(2, "0")}</span>
              <span className="mask">
                <span className="mask__in">{l.label}</span>
              </span>
            </a>
          ))}
        </nav>
        <aside className="menu__aside">
          <p className="menu__label">{t.nav.portalsTitle}</p>
          {t.nav.portals.map((p) => (
            <a key={p} className="menu__portal" href="#">
              {p}
              <Arrow />
            </a>
          ))}
          <p className="menu__label">{t.contact.emergency}</p>
          <a className="menu__emergency" href={`tel:${t.contact.emergencyNum}`}>
            {t.contact.emergencyNum}
          </a>
        </aside>
      </div>
    </>
  );
}
