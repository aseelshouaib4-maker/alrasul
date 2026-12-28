"use client";

import { useSite } from "./SiteContext";
import { LogoMark } from "./ui";

/** The footer: a light ground, so the logo keeps its colours. Shared by every page. */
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
