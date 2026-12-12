"use client";

import { PORTAL_URL } from "@/lib/content";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines } from "./ui";
import { Icon, type IconName } from "./icons";

/**
 * Patient portal: the way to results someone is waiting for. The promise and
 * the door to the portal on one side; on the other, what is waiting there, as
 * an index in the same ruled-row form as the achievements list.
 */
export default function Portal() {
  const { t } = useSite();
  const p = t.portal;

  return (
    <section className="portal sec" id="portal">
      <div className="portal__grid">
        <div className="portal__head">
          <BrandLabel index="07">{p.eyebrow}</BrandLabel>
          <Lines lines={p.lines} className="h2" />
          <p className="portal__text" data-reveal="">
            {p.text}
          </p>
          <div className="portal__act" data-reveal="">
            <Cta href={PORTAL_URL} target="_blank" rel="noopener noreferrer">
              {p.cta}
            </Cta>
            <p className="portal__note">{p.note}</p>
          </div>
        </div>

        <ul className="portal__list">
          {p.items.map((it) => (
            <li className="portal__item" key={it.name} data-reveal="end">
              <span className="portal__icon" aria-hidden>
                <Icon name={it.icon as IconName} size={26} />
              </span>
              <span className="portal__name">{it.name}</span>
              <span className="portal__desc">{it.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
