"use client";

import { useSite } from "./SiteContext";
import { LogoMark } from "./ui";
import Wave from "./Wave";

/** The footer: a light ground, so the logo keeps its colours, under the flowing edge (left off on the About pages). Shared by every page. */
export default function Footer({ wave = true }: { wave?: boolean } = {}) {
  const { t, scrollTo, href } = useSite();
  const c = t.contact;
  const f = t.footer;

  return (
    <footer className="foot">
      {wave && <Wave className="foot__wave" />}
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
                <a key={l.label} href={href(l.href)}>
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
