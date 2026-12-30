"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, MOTION_OK } from "@/lib/gsap";
import { careersDictionaries, FIELDS, type Field, type Vacancy } from "@/lib/careers";
import { CAREERS_OTHER } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Photo } from "../ui";
import { SecHead } from "../about/parts";
import { Filter, useFlipList } from "../media/parts";
import { UploadCv } from "./UploadCv";

/**
 * 01 · Open positions: job postings as cards, three in a row, any number of
 * them, the most needed first and then the newest. Each says where, when it was
 * posted, what the work is and its terms, and takes a CV by its own button. The
 * last card is for whoever finds nothing on the list.
 */
export function Openings({ items }: { items: Vacancy[] }) {
  const { locale, ready } = useSite();
  const c = careersDictionaries[locale];
  const t = c.jobs;
  const [field, setField] = useState<Field | "all">("all");
  // Kept here, by position, so that a CV already added survives the filter.
  const [cvs, setCvs] = useState<Record<string, File | undefined>>({});
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const change = useFlipList(list, field);

  // The cards rise in once, row by row. From then on only the filter moves them:
  // a reveal that plays again would stop a card halfway to its new place.
  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.set("[data-item]", { opacity: 0, y: 56 });
        ScrollTrigger.batch("[data-item]", {
          start: "top 92%",
          once: true,
          onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, clearProps: "opacity,transform" }),
        });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  const sorted = [...items].sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.posted.localeCompare(a.posted));
  const shown = sorted.filter((x) => field === "all" || x.field === field);
  const fields = FIELDS.filter((f) => items.some((x) => x.field === f));
  const cv = (job: string, about?: string) => <UploadCv job={job} about={about} cv={cvs[job]} setCv={(f) => setCvs((all) => ({ ...all, [job]: f }))} />;
  const pick = (f: Field | "all") =>
    f !== field &&
    change(
      () => setField(f),
      f === "all" ? [] : Array.from(list.current?.querySelectorAll("[data-field]") ?? []).filter((el) => (el as HTMLElement).dataset.field !== f),
    );

  return (
    <section className="jobs" id="vacancies" ref={root}>
      <SecHead index="01" label={t.label} lines={t.lines}>
        {fields.length > 1 && <Filter label={t.filter} value={field} onChange={pick} options={(["all", ...fields] as const).map((f) => ({ key: f, label: c.fields[f] }))} />}
      </SecHead>
      {!items.length && <p className="jobs__none">{t.none}</p>}
      <ul ref={list}>
        {shown.map((x) => (
          <li key={x.slug} className="jc" data-item="" data-field={x.field} data-flip-id={x.slug}>
            <p className="jc__top">
              <b>{x.dept}</b>
              <span>
                {t.posted} <time dateTime={x.posted}>{x.date}</time>
              </span>
            </p>
            <h3>{x.title}</h3>
            <p>{x.line}</p>
            <div className="jc__foot">
              <ul className="jc__terms">
                <li>{x.part ? t.part : t.full}</li>
                <li>{x.hours}</li>
                <li>{x.needs}</li>
              </ul>
              {cv(x.slug, x.title)}
            </div>
          </li>
        ))}
        <li className="jc jc--other" data-item="" data-flip-id="other" key="other">
          <Photo src={CAREERS_OTHER} sizes="(max-width: 699px) 100vw, 33vw" />
          <h3>{c.send.title}</h3>
          <p>{c.send.text}</p>
          {cv("")}
        </li>
      </ul>
    </section>
  );
}
