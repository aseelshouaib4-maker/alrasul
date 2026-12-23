"use client";

import { useRef } from "react";
import { departmentsDictionaries, type Department } from "@/lib/departments";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { useListReveal } from "../media/parts";
import { Art } from "./art";

/**
 * A department's services as cards on the brand's three colours, thinned: the
 * service's drawing, its name and one short line. The whole card leads to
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
    <section className="sec srvs" id="services" data-n={Math.min(dept.services.length, 4)} ref={root}>
      <SecHead index={index} label={d.page.services} lines={d.page.servicesLines} />
      <ul className="srvs__grid">
        {dept.services.map((s) => (
          <li className="srv" key={s.name}>
            <a className="srv__card" href={urgent ? `tel:${d.tel}` : `/${locale}#book`}>
              <Art name={s.art} className="srv__art" />
              <h3 className="srv__name">{s.name}</h3>
              <p className="srv__text">{s.text}</p>
              <span className="sr-only">{urgent ? d.page.call : d.find.book}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
