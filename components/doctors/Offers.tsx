"use client";

import { portfolioDictionaries, type DoctorService } from "@/lib/portfolio";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Art } from "../departments/art";
import { Cta } from "../ui";

/** Services have two designs: true, a plain list; false, the earlier white cards with drawings. */
const LIST: boolean = true;

/**
 * 04 Services: the title at the start, and beside it each service on a line of
 * its own: its name, a few words, and the button that books it (it fills the
 * service into the form below).
 *
 * The earlier design: white cards on the tint, as in the client's reference, with the
 * service's drawing where it has a portrait, standing over the card's top edge.
 * Under a hairline, the name and what kind of visit it is; at the far end, the
 * way to book it, which fills the service into the form below.
 */
export function Offers({ items, index, ground, onBook }: { items: DoctorService[]; index: string; ground: React.ReactNode; onBook: (name: string) => void }) {
  const { locale } = useSite();
  const t = portfolioDictionaries[locale].services;
  if (LIST)
    return (
      <section className="sec of of--list" id="services">
        {ground}
        <SecHead index={index} label={t.label} lines={t.lines} />
        <ul className="of__list">
          {items.map((s) => (
            <li key={s.name} data-reveal="">
              <h3>{s.name}</h3>
              <p>{s.text}</p>
              <Cta type="button" size="sm" reveal="none" aria-label={`${t.book}: ${s.name}`} onClick={() => onBook(s.name)}>
                {t.book}
              </Cta>
            </li>
          ))}
        </ul>
      </section>
    );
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
