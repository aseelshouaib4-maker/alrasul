"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap, useGSAP, ScrollTrigger } from "@/lib/gsap";
import { BCI_URL, PORTAL_URL } from "@/lib/content";
import { useSite } from "./SiteContext";
import { Cta, LogoMark } from "./ui";
import { Icon } from "./icons";
import NavSearch from "./NavSearch";

/**
 * The site's navigation. On the homepage its links glide to the sections and
 * the bar is clear over the hero; on other pages the links are ordinary links
 * (homepage sections are reached through the homepage) and `solid` keeps the
 * bar frosted white over a light page. `current` names the top-level item the
 * page belongs to, e.g. "/about".
 */
export default function Header({ solid = false, current }: { solid?: boolean; current?: string } = {}) {
  const { t, locale, scrollTo, ready, home, href } = useSite();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [panel, setPanel] = useState<"search" | "lang" | `sub-${number}` | null>(null);
  const [unfolded, setUnfolded] = useState<string | null>(null); // the phone menu's open item
  const [active, setActive] = useState(() => (current ? t.nav.items.findIndex((it) => it.href === current) : 0));
  const hdr = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuTl = useRef<gsap.core.Timeline | null>(null);
  // While the menu or a panel is open the bar stays put and stays solid.
  const open = menuOpen || panel !== null;
  const holdRef = useRef(false);
  holdRef.current = open;

  // Intro: the bar drops in as the preloader hands over.
  useGSAP(
    () => {
      if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.from(".nav__in > *", { y: -18, autoAlpha: 0, duration: 1.1, ease: "expo.out", stagger: 0.07, delay: 0.5 });
    },
    { dependencies: [ready], scope: hdr },
  );

  // Clear over the hero only at the very top; solid from the first scroll.
  // Hide on scroll down, return on scroll up; mark the item for the section in view.
  useGSAP(() => {
    const el = hdr.current!;
    let anchor = 0; // where the scroll last changed direction
    let dir = 1;
    let down = false;
    // Over the hero the bar is a dark fade with white content; it turns to the
    // white glass once the page's hem has risen past it.
    const hem = document.querySelector<HTMLElement>(".hem");
    const stage = document.querySelector<HTMLElement>(".hero__stage"); // on phones the photo ends above the widget
    const overHero = () => {
      const under = (part: HTMLElement | null) => !!part && part.getBoundingClientRect().bottom > el.offsetHeight;
      // Once a hero taller than the screen scrolls, its title would run into the clear bar.
      const still = !!stage && stage.getBoundingClientRect().top > -18;
      el.dataset.hero = String(under(hem) && under(stage) && still);
    };
    overHero();
    const hide = ScrollTrigger.create({
      start: 0,
      end: "max",
      onRefresh: overHero,
      onUpdate: (self) => {
        const y = self.scroll();
        el.dataset.scrolled = String(solid || y > 12);
        overHero();
        if (self.direction !== dir) {
          dir = self.direction;
          anchor = y;
        }
        if (holdRef.current) return;
        // Small upward corrections (a stage settling on its state) do not bring the bar back.
        const next = dir === 1 ? y > 200 : y > 200 && anchor - y < 70;
        if (next === down) return;
        down = next;
        el.dataset.hidden = String(down);
        const focused = document.activeElement as HTMLElement | null;
        if (down && focused && el.contains(focused)) focused.blur();
        gsap.to(el, { yPercent: down ? -150 : 0, duration: 0.6, ease: "power3.out", overwrite: true }); // clears its shadow too
      },
    });
    const spies = (home ? t.nav.items : []).flatMap((it, i) => {
      const target = it.href.startsWith("#") && it.href.length > 1 ? document.getElementById(it.href.slice(1)) : null;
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

  // Panels close on Escape or a click outside the header.
  useEffect(() => {
    if (!panel) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (panel.startsWith("sub")) hdr.current?.querySelector<HTMLElement>('.nav__sub > button[aria-expanded="true"]')?.focus();
      setPanel(null);
    };
    const down = (e: PointerEvent) => !hdr.current?.contains(e.target as Node) && setPanel(null);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", down);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", down);
    };
  }, [panel]);

  // Small screens: the menu unrolls from the bar.
  const { contextSafe } = useGSAP({ scope: menu });
  const toggleMenu = contextSafe((next: boolean) => {
    const el = menu.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    menuTl.current?.kill();
    setMenuOpen(next);
    setPanel(null);
    if (reduce) {
      gsap.set(el, { visibility: next ? "visible" : "hidden", clipPath: "none" });
      return;
    }
    if (next) {
      menuTl.current = gsap
        .timeline()
        .set(el, { visibility: "visible", clipPath: "inset(0% 0% 100% 0%)" })
        .to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut" })
        .fromTo(".menu__link .mask__in", { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "expo.out", stagger: 0.05 }, 0.3)
        .fromTo(".menu__foot > *", { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.8, ease: "expo.out", stagger: 0.06 }, 0.5);
    } else {
      menuTl.current = gsap
        .timeline()
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.6, ease: "expo.inOut" })
        .set(el, { visibility: "hidden" });
    }
  });

  // Page links (and every link off the homepage) are followed as they are; on the homepage, anchors glide.
  const go = (e: React.MouseEvent, href: string) => {
    // A section of the page already open ("/about#mission" while on About us): glide to it, no reload.
    const [path, hash] = href.split("#");
    if (hash && path.startsWith("/") && location.pathname.replace(/\/$/, "") === `/${locale}${path}`) {
      e.preventDefault();
      if (menuOpen) toggleMenu(false);
      setTimeout(() => scrollTo(`#${hash}`), menuOpen ? 400 : 0);
      return;
    }
    if (href.startsWith("/") || (!home && href !== "#")) {
      if (menuOpen) toggleMenu(false);
      return;
    }
    e.preventDefault();
    if (menuOpen) toggleMenu(false);
    if (href === "#top") setTimeout(() => scrollTo(0), menuOpen ? 400 : 0);
    else if (href.startsWith("#") && href.length > 1) setTimeout(() => scrollTo(href), menuOpen ? 400 : 0);
  };

  // "Book now" returns to the booking widget and puts the cursor in its first field.
  const book = (e: React.MouseEvent) => {
    if (!home) return; // the link takes the visitor to the homepage's booking widget
    e.preventDefault();
    if (menuOpen) toggleMenu(false);
    setPanel(null);
    scrollTo("#book");
    const focus = () => document.querySelector<HTMLButtonElement>("#book .bw__trigger")?.focus({ preventScroll: true });
    setTimeout(focus, window.scrollY > 40 ? 1700 : 100);
  };

  const langs = t.nav.languages.map((l) => (
    <li key={l.code}>
      <a href={pathname.replace(/^\/(en|ar)(?=\/|$)/, `/${l.code}`)} lang={l.code} aria-current={l.code === locale ? "true" : undefined}>
        {l.label}
      </a>
    </li>
  ));

  // The menu has room for every page; the bar keeps to the approved five.
  const pages: { label: string; href: string; menu?: { label: string; href: string }[] }[] = [...t.nav.items.slice(0, -1), ...t.nav.more, ...t.nav.items.slice(-1)];

  return (
    <>
      <header className="nav" ref={hdr} data-home={home || undefined} data-open={open || undefined} data-scrolled={solid ? "true" : undefined}>
        <div className="nav__in">
          <a className="nav__logo" href={href("#top")} onClick={(e) => go(e, "#top")} aria-label={t.name}>
            <LogoMark height={40} />
            <span className="nav__logo-text">
              {t.logo.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </span>
          </a>

          <nav className="nav__links" aria-label={t.nav.menu}>
            <ul>
              {t.nav.items.map((it, i) => (
                <li className="nav__item" key={it.label}>
                  {it.menu ? (
                    // The word only opens the choice.
                    <div className="nav__sub" onBlur={(e) => panel === `sub-${i}` && !e.currentTarget.contains(e.relatedTarget) && setPanel(null)}>
                      <button
                        type="button"
                        className="nav__link"
                        aria-expanded={panel === `sub-${i}`}
                        aria-controls={`nav-sub-${i}`}
                        aria-current={current && active === i ? "true" : undefined}
                        onClick={() => setPanel(panel === `sub-${i}` ? null : `sub-${i}`)}
                        onKeyDown={(e) => {
                          if (e.key !== "ArrowDown") return;
                          e.preventDefault();
                          const first = e.currentTarget.nextElementSibling;
                          setPanel(`sub-${i}`);
                          requestAnimationFrame(() => first?.querySelector("a")?.focus());
                        }}
                      >
                        {it.label}
                        <Icon name="chevron-down" size={16} stroke={1.75} />
                      </button>
                      <ul className="nav__sub-pop" id={`nav-sub-${i}`} hidden={panel !== `sub-${i}`}>
                        {it.menu.map((m) => (
                          <li key={m.label}>
                            <a href={href(m.href)} aria-current={pathname === href(m.href) ? "page" : undefined} onClick={(e) => {
                              setPanel(null);
                              go(e, m.href);
                            }}>
                              {m.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <a
                      className="nav__link"
                      href={href(it.href)}
                      aria-current={(home || current) && active === i ? "true" : undefined}
                      onClick={(e) => go(e, it.href)}
                    >
                      {it.label}
                    </a>
                  )}
                </li>
              ))}
              {/* The institution has a site of its own: a link like the others, red, its arrow pointing out. */}
              <li className="nav__item">
                <a className="nav__link nav__link--out" href={BCI_URL} target="_blank" rel="noopener noreferrer" aria-label={t.nav.bciTitle}>
                  <span>{t.nav.bciShort || t.nav.bci}</span>
                  <Icon name="arrow-up-right" size={16} stroke={1.75} />
                  {t.nav.bciShort && (
                    <span className="nav__full" aria-hidden="true">
                      {t.nav.bci}
                    </span>
                  )}
                </a>
              </li>
            </ul>
          </nav>

          <div className="nav__tools">
            <button
              type="button"
              className="nav__icon"
              aria-label={t.nav.search}
              aria-expanded={panel === "search"}
              aria-controls="nav-search"
              onClick={() => setPanel(panel === "search" ? null : "search")}
            >
              <Icon name={panel === "search" ? "close" : "search"} size={18} />
            </button>
            <div className="nav__lang">
              <button
                type="button"
                className="nav__icon"
                aria-label={t.nav.language}
                aria-expanded={panel === "lang"}
                aria-controls="nav-lang"
                onClick={() => setPanel(panel === "lang" ? null : "lang")}
              >
                <Icon name="globe" size={18} />
              </button>
              <ul className="nav__lang-pop" id="nav-lang" hidden={panel !== "lang"}>
                {langs}
              </ul>
            </div>
            <Cta href={href("#book")} size="sm" tone="quiet" reveal="none" className="nav__book" onClick={book}>
              {t.nav.book}
            </Cta>
            <Cta href={href(PORTAL_URL)} size="sm" reveal="none" className="nav__portal" aria-label={t.nav.account} icon={<Icon name="user" size={18} stroke={1.5} />}>
              {t.nav.account}
            </Cta>
            <button
              type="button"
              className="nav__burger"
              aria-label={menuOpen ? t.nav.close : t.nav.menu}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => toggleMenu(!menuOpen)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>

        <div className="nav__search" id="nav-search" hidden={panel !== "search"} data-lenis-prevent="">
          {panel === "search" && (
            <NavSearch
              close={() => setPanel(null)}
              follow={(e, to) => {
                setPanel(null);
                go(e, to);
              }}
            />
          )}
        </div>
      </header>

      <div className="menu" id="site-menu" ref={menu} aria-hidden={!menuOpen}>
        <button
          type="button"
          className="menu__search"
          onClick={() => {
            toggleMenu(false);
            setPanel("search");
          }}
        >
          <Icon name="search" size={20} />
          {t.nav.searchTitle}
        </button>
        <nav className="menu__nav" aria-label={t.nav.menu}>
          {pages.map((l, i) =>
            l.menu ? (
              <div key={l.label} className="menu__sub">
                <button type="button" className="menu__link" aria-expanded={unfolded === l.label} aria-controls={`menu-sub-${i}`} onClick={() => setUnfolded(unfolded === l.label ? null : l.label)}>
                  <span className="mask">
                    <span className="mask__in">
                      {l.label}
                      <Icon name="chevron-down" size={24} stroke={1.5} />
                    </span>
                  </span>
                </button>
                <ul id={`menu-sub-${i}`} hidden={unfolded !== l.label}>
                  {l.menu.map((m) => (
                    <li key={m.label}>
                      <a href={href(m.href)} onClick={(e) => go(e, m.href)}>
                        {m.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <a key={l.label} className="menu__link" href={href(l.href)} onClick={(e) => go(e, l.href)}>
                <span className="mask">
                  <span className="mask__in">{l.label}</span>
                </span>
              </a>
            ),
          )}
          <a className="menu__link menu__link--out" href={BCI_URL} target="_blank" rel="noopener noreferrer" aria-label={t.nav.bciTitle}>
            <span className="mask">
              <span className="mask__in">
                {/* The arrow keeps to the last word when a long name takes two lines. */}
                {t.nav.bci.slice(0, t.nav.bci.lastIndexOf(" ") + 1)}
                <span className="menu__last">
                  {t.nav.bci.slice(t.nav.bci.lastIndexOf(" ") + 1)}
                  <Icon name="arrow-up-right" size={22} stroke={1.75} />
                </span>
              </span>
            </span>
          </a>
        </nav>
        <div className="menu__foot">
          <ul className="menu__langs" aria-label={t.nav.language}>
            {langs}
          </ul>
          <Cta href={href("#book")} tone="quiet" reveal="none" onClick={book}>
            {t.nav.book}
          </Cta>
          <Cta href={href(PORTAL_URL)} reveal="none" icon={<Icon name="user" size={20} stroke={1.5} />}>
            {t.nav.account}
          </Cta>
        </div>
      </div>
    </>
  );
}
