"use client";

import { portfolioDictionaries, type DoctorService } from "@/lib/portfolio";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Art } from "../departments/art";

/**
 * 04 Services: white cards on the tint, as in the client's reference, with the
 * service's drawing where it has a portrait, standing over the card's top edge.
 * Under a hairline, the name and what kind of visit it is; at the far end, the
 * way to book it, which fills the service into the form below.
 */
export function Offers({ items, index, ground, onBook }: { items: DoctorService[]; index: string; ground: React.ReactNode; onBook: (name: string) => void }) {
  const { locale } = useSite();
  const t = portfolioDictionaries[locale].services;
  return (
    <section className="sec of" id="services">
      {ground}
      <SecHead index={index} label={t.label} lines={t.lines} />
      <ul className="of__row">
        {items.map((s) => (
          <li key={s.name} className="of__card" data-reveal="">
            <Art name={s.art} className="of__art" />
            <p className="of__text">{s.text}</p>
            <div className="of__foot">
              <div>
                <h3 className="of__name">{s.name}</h3>
                <p className="of__kind">{s.kind}</p>
              </div>
              <button type="button" className="tlink of__book" onClick={() => onBook(s.name)}>
                {t.book}
                <span className="sr-only">: {s.name}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
