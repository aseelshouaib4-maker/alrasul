"use client";

import { useRef } from "react";
import { departmentsDictionaries, type Department } from "@/lib/departments";
import { useSite } from "../SiteContext";
import { pad, SecHead } from "../about/parts";
import { useListReveal } from "../media/parts";
import { Art } from "./art";
import { LineArt } from "./lineArt";

/** The cards have two designs: true, a line icon, an arrow and a large number; false, the earlier colour drawings. */
const NUMBERED: boolean = true;

/**
 * A department's services as cards, as in the client's reference: the service's
 * icon on a white tile, an arrow, its name, and its number set large; one short
 * line takes the number's place under the pointer. The whole card leads to
 * booking (Emergency's to the phone). Two or three services share the row with
 * the title; more take the full width, four to a row.
 */
export function Services({ dept, index }: { dept: Department; index: string }) {
  const { locale } = useSite();
  const d = departmentsDictionaries[locale];
  const root = useRef<HTMLElement>(null);
  useListReveal(root, ".srv", dept.slug);
  const urgent = dept.slug === "emergency";

  return (
    <section className={NUMBERED ? "sec srvs srvs--n" : "sec srvs"} id="services" data-n={Math.min(dept.services.length, 4)} ref={root}>
      <SecHead index={index} label={d.page.services} lines={d.page.servicesLines} />
      <ul className="srvs__grid">
        {dept.services.map((s, i) => (
          <li className="srv" key={s.name}>
            <a className="srv__card" href={urgent ? `tel:${d.tel}` : `/${locale}#book`}>
              {NUMBERED ? (
                <>
                  <span className="srv__top" aria-hidden>
                    <span className="srv__tile">
                      <LineArt name={s.art} />
                    </span>
                    <svg className="srv__go" viewBox="0 0 24 24">
                      <path d="M4 20L20 4M7 4h13v13" />
                    </svg>
                  </span>
                  <h3 className="srv__name">{s.name}</h3>
                  <p className="srv__text">{s.text}</p>
                  <span className="srv__n" aria-hidden>
                    {pad(i + 1)}
                  </span>
                </>
              ) : (
                <>
                  <Art name={s.art} className="srv__art" />
                  <h3 className="srv__name">{s.name}</h3>
                  <p className="srv__text">{s.text}</p>
                </>
              )}
              <span className="sr-only">{urgent ? d.page.call : d.find.book}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
