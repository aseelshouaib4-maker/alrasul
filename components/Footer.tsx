"use client";

import { usePathname } from "next/navigation";
import { useSite } from "./SiteContext";
import { LogoMark } from "./ui";

/**
 * The footer on phones: the logo, the site's main pages
 * in centred rows, and the rights. Everything else the wide footer lists is in
 * the menu or on those pages.
 */
function Small() {
  const { t, scrollTo, href, home } = useSite();
  const pathname = usePathname();
  const links = [...t.nav.items.slice(0, -1), ...t.nav.more, ...t.nav.items.slice(-1)];

  return (
    <div className="foot__m">
      <div className="foot__logo">
        <LogoMark height={54} />
        <p>{t.name}</p>
      </div>
      <nav className="foot__links" aria-label={t.name}>
        {links.map((l) => {
          const top = l.href === "#top";
          const on = top ? home : pathname.startsWith(href(l.href));
          return (
            <a
              key={l.label}
              href={href(l.href)}
              aria-current={on ? "page" : undefined}
              onClick={
                top && home
                  ? (e) => {
                      e.preventDefault();
                      scrollTo(0);
                    }
                  : undefined
              }
            >
              {l.label}
            </a>
          );
        })}
      </nav>
      <p className="foot__rights">{t.footer.rights}</p>
    </div>
  );
}

/** The footer: a light ground, so the logo keeps its colours. Shared by every page. Phones get a short one of their own (globals.css shows one or the other). */
export default function Footer() {
  const { t, scrollTo, href, home } = useSite();
  const c = t.contact;
  const f = t.footer;

  // On the homepage the booking form is above, at the very top: glide there.
  const book = (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo("#book");
  };

  return (
    <footer className="foot">
      <Small />
      <div className="foot__in">
        <div className="foot__cols">
          <div className="foot__brand">
            <LogoMark height={58} />
            <p>{t.name}</p>
            <a href={`https://${f.site}`} dir="ltr">
              {f.site}
            </a>
            <a href={`tel:${c.phoneHref}`} dir="ltr">
              {f.phone}
            </a>
          </div>
          {f.groups.map((g) => (
            <div key={g.title} className="foot__col">
              <p className="foot__title">{g.title}</p>
              {g.links.map((l) => (
                <a key={l.label} href={href(l.href)} onClick={home && l.href === "#book" ? book : undefined}>
                  {l.label}
                </a>
              ))}
            </div>
          ))}
        </div>

        <div className="foot__bar">
          <span>{f.rights}</span>
          <button type="button" onClick={() => scrollTo(0)} className="tlink">
            {t.common.backTop}
          </button>
        </div>
      </div>
    </footer>
  );
}
