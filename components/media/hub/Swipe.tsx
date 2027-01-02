"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "../../icons";
import { useSite } from "../../SiteContext";
import { motionOk } from "../parts";

const TURN = {
  en: { prev: "Previous", next: "Next" },
  ar: { prev: "السابق", next: "التالي" },
};

/**
 * A list that on phones is one row to swipe (hub.css, .mh-row), with the place in it and
 * two buttons underneath. On wider screens it is the plain list, as its class lays it out.
 */
export function Swipe({ n, className, children }: { n: number; className: string; children: ReactNode }) {
  const { locale, rtl } = useSite();
  const box = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const t = TURN[locale];

  useEffect(() => {
    const el = box.current!;
    const read = () => {
      const b = el.getBoundingClientRect();
      const mid = b.left + b.width / 2;
      const off = [...el.children].map((c) => {
        const r = c.getBoundingClientRect();
        return Math.abs(r.left + r.width / 2 - mid);
      });
      setAt(off.indexOf(Math.min(...off)));
    };
    el.addEventListener("scroll", read, { passive: true });
    return () => el.removeEventListener("scroll", read);
  }, []);

  const turn = (by: number) => {
    const el = box.current!;
    const next = el.children[at + by];
    if (!next) return;
    const step = next.getBoundingClientRect().left - el.children[at].getBoundingClientRect().left;
    el.scrollBy({ left: step, behavior: motionOk() ? "smooth" : "auto" });
  };

  return (
    <>
      <ul ref={box} className={`mh-row ${className}`}>
        {children}
      </ul>
      {n > 1 && (
        <div className="mh-turn">
          <p dir="ltr">
            {at + 1} / {n}
          </p>
          <div>
            <button type="button" aria-label={t.prev} disabled={at === 0} onClick={() => turn(-1)}>
              <Icon name={rtl ? "chevron-right" : "chevron-left"} size={22} />
            </button>
            <button type="button" aria-label={t.next} disabled={at === n - 1} onClick={() => turn(1)}>
              <Icon name={rtl ? "chevron-left" : "chevron-right"} size={22} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
