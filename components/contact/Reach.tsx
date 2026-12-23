"use client";

import { contactDictionaries, DIRECTIONS, EMAIL, PHONE } from "@/lib/contact";
import { useSite } from "../SiteContext";
import { Icon, type IconName } from "../icons";
import { SecHead } from "../about/parts";

/** 01 · The three ways to reach the hospital, on the Careers page's cards: a plain icon, the detail set large, and a colour that rises from the foot. Each card is one link. */
export function Reach() {
  const { locale } = useSite();
  const c = contactDictionaries[locale];
  const t = c.reach;
  const ways: { icon: IconName; label: string; value: string; href: string; ltr?: boolean; away?: boolean }[] = [
    { icon: "phone", label: t.phone, value: PHONE.label, href: `tel:${PHONE.tel}`, ltr: true },
    { icon: "mail", label: t.email, value: EMAIL, href: `mailto:${EMAIL}`, ltr: true },
    { icon: "map-pin", label: t.address, value: c.address, href: DIRECTIONS, away: true },
  ];

  return (
    <section className="sec rch" id="info">
      <SecHead index="01" label={t.title} lines={t.lines} />
      <ul className="rch__ways">
        {ways.map((w) => (
          <li key={w.icon} data-reveal="">
            <a className="rch__way" href={w.href} {...(w.away && { target: "_blank", rel: "noopener noreferrer" })}>
              <span className="rch__fill" aria-hidden />
              <span className="rch__top">
                <Icon name={w.icon} size={34} />
                <span>{w.label}</span>
              </span>
              <span className="rch__value">{w.ltr ? <bdi dir="ltr">{w.value}</bdi> : w.value}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
