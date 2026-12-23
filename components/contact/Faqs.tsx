"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { contactDictionaries, PHONE } from "@/lib/contact";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";
import { SecHead } from "../about/parts";
import { Marked, motionOk } from "../media/parts";

/**
 * 03 · FAQs, after the guide's Question pattern (v1.3, page 23): one turquoise
 * strip leads from the question to its answer. Here it is a single strip that
 * travels down the list to whichever question is open. Typing narrows the
 * list and marks the words found.
 */
export function Faqs() {
  const { locale, href } = useSite();
  const t = contactDictionaries[locale].faqs;
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<number | null>(0);
  const list = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);

  const find = (words: string) => {
    const s = words.trim().toLowerCase();
    return t.items.map((x, i) => ({ ...x, i })).filter((x) => !s || `${x.q} ${x.a}`.toLowerCase().includes(s));
  };
  const shown = find(q);
  // The first answer found opens by itself.
  const search = (words: string) => {
    setQ(words);
    setOpen(find(words)[0]?.i ?? null);
  };

  // The strip keeps to the open question, following it as the answers fold and unfold.
  useLayoutEffect(() => {
    const el = list.current!;
    const moving = placed.current && motionOk();
    const place = () => {
      const on = el.querySelector<HTMLElement>("[data-open='true']");
      const to = on ? { y: on.offsetTop, height: on.offsetHeight, opacity: 1 } : { opacity: 0 };
      if (moving) gsap.to(strip.current, { ...to, duration: 0.5, ease: "power3.out", overwrite: true });
      else gsap.set(strip.current, to);
      placed.current = true;
    };
    place();
    const ro = new ResizeObserver(place);
    [...el.children].forEach((c) => ro.observe(c));
    return () => ro.disconnect();
  }, [open, q]);

  return (
    <section className="sec faqs" id="faqs">
      <div className="faqs__side">
        <SecHead index="03" label={t.label} lines={t.lines} />
        <label className="faqs__search" data-reveal="">
          <Icon name="search" size={20} />
          <input type="search" value={q} onChange={(e) => search(e.target.value)} placeholder={t.search} aria-label={t.search} aria-controls="faq-list" />
        </label>
      </div>

      <div className="faqs__list" id="faq-list" ref={list} data-reveal="">
        <span className="faqs__strip" ref={strip} aria-hidden />
        {shown.map((x) => {
          const on = open === x.i;
          return (
            <div key={x.i} className="faq" data-open={on}>
              <h3>
                <button type="button" className="faq__q" aria-expanded={on} aria-controls={`faq-${x.i}`} id={`faq-q-${x.i}`} onClick={() => setOpen(on ? null : x.i)}>
                  <span>
                    <Marked text={x.q} query={q} />
                  </span>
                  <span className="faq__sign" aria-hidden />
                </button>
              </h3>
              <div className="faq__a" id={`faq-${x.i}`} role="region" aria-labelledby={`faq-q-${x.i}`} inert={!on}>
                <div>
                  <p>
                    <Marked text={x.a} query={q} />
                  </p>
                  {x.link && (
                    <a className="tlink" href={href(x.link.href)}>
                      {x.link.label}
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {!shown.length && (
          <p className="faqs__none" role="status">
            {t.none}{" "}
            <a href={`tel:${PHONE.tel}`} dir="ltr">
              {PHONE.label}
            </a>
          </p>
        )}
      </div>
    </section>
  );
}
