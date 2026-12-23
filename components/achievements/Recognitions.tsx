"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";
import { SHOW_DEPARTMENTS } from "@/lib/content";
import { getLenis } from "@/lib/lenis";
import { achievementsDictionaries, RECOGNITIONS, SERVICE_NODES, specialties, type Achievement } from "@/lib/achievements";
import { useSite } from "../SiteContext";
import { Icon } from "../icons";
import { SecHead } from "../about/parts";
import { motionOk } from "../media/parts";

const src = (n: number) => `/images/test/cert-${n}.svg`;

type Wire = { key: string; d: string; x: number; y: number };

/** Where an element sits inside `box`, whatever transform its entrance has on it. */
function place(el: HTMLElement, box: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== box; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/**
 * 03 · Recognitions and certifications, each wired to the services it covers
 * and the doctors behind it. The certificate stands on the slanted panel of
 * the guide's Honouring pattern (v1.3, page 60). Choose another and it rises
 * over the last, the panel turns turquoise or green, and lines run out to the
 * services and specialties it is linked to. On phones the links are simply
 * listed under it. The certificate opens large, as on the About page.
 */
export function Recognitions({ items }: { items: Achievement[] }) {
  const { locale, href, ready } = useSite();
  const a = achievementsDictionaries[locale];
  const t = a.rec;
  const [at, setAt] = useState(0);
  const cur = RECOGNITIONS[at];
  const info = (slug: string) => items.find((x) => x.slug === slug)!;
  const it = info(cur.slug);
  const docs = specialties(locale);

  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [wires, setWires] = useState<Wire[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  const measure = useCallback(() => {
    const b = box.current!;
    const c = place(card.current!, b);
    const on = [...b.querySelectorAll<HTMLElement>(".av-node[data-on='true']")];
    setSize({ w: b.offsetWidth, h: b.offsetHeight });
    setWires(
      on.flatMap((el) => {
        const n = place(el, b);
        const left = n.x + n.w / 2 < c.x; // which side of the certificate it is on, in either direction of reading
        const x1 = left ? c.x : c.x + c.w;
        const x2 = left ? n.x + n.w : n.x;
        if (left ? x2 >= x1 : x2 <= x1) return []; // stacked (phones): no room, no lines
        const y1 = c.y + c.h * 0.62;
        const y2 = n.y + n.h / 2;
        const m = (x1 + x2) / 2;
        return [{ key: `${el.dataset.key}`, d: `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`, x: x2, y: y2 }];
      }),
    );
  }, []);

  useLayoutEffect(measure, [measure, at]);
  useEffect(() => {
    const ro = new ResizeObserver(measure);
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, [measure]);

  /** The lines run out from the certificate; each ends in a small square as it arrives. */
  const draw = useCallback(() => {
    const b = box.current!;
    gsap.fromTo(b.querySelectorAll(".av-wire path"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.inOut", stagger: 0.05, overwrite: true });
    gsap.fromTo(b.querySelectorAll(".av-wire rect"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.35, delay: 0.6, ease: "power2.out", stagger: 0.05, overwrite: true });
  }, []);

  const first = useRef(true);
  const keys = wires.map((w) => w.key).join();
  useLayoutEffect(() => {
    if (!keys || !motionOk()) return;
    if (first.current) {
      first.current = false;
      return;
    }
    draw();
  }, [at, keys, draw]);

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        ScrollTrigger.create({ trigger: box.current, start: "top 55%", onEnter: draw });
      });
    },
    { scope: box, dependencies: [ready] },
  );

  // The chosen certificate rises over the last one, and the panel's words follow.
  const z = useRef(1);
  const show = (i: number) => {
    if (i === at) return;
    setAt(i);
    const sheet = card.current!.querySelectorAll<HTMLElement>(".av-hon__sheet")[i];
    gsap.set(sheet, { zIndex: ++z.current });
    if (motionOk()) gsap.fromTo(sheet, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "expo.out", overwrite: true });
  };
  const said = useRef(false);
  useLayoutEffect(() => {
    if (said.current && motionOk()) gsap.fromTo(card.current!.querySelectorAll(".av-hon__cap > *"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out", stagger: 0.06, overwrite: true });
    said.current = true;
  }, [at]);

  return (
    <section className="sec av-rec" id="recognitions">
      <SecHead index="03" label={t.label} lines={t.lines} />

      <div className="av-web" ref={box}>
        <svg className="av-wire" width={size.w} height={size.h} aria-hidden>
          {wires.map((w) => (
            <g key={w.key}>
              <path d={w.d} pathLength={1} />
              <rect x={w.x - 4} y={w.y - 4} width={8} height={8} />
            </g>
          ))}
        </svg>

        <div className="av-web__mid">
          <div className="av-hon" ref={card} data-tone={at % 2 ? "green" : "turquoise"} data-reveal="">
            <span className="av-hon__panel" aria-hidden />
            <button
              type="button"
              className="av-hon__cert"
              aria-label={`${t.enlarge}: ${it.title}`}
              onClick={() => {
                dialog.current?.showModal();
                getLenis()?.stop();
              }}
            >
              {RECOGNITIONS.map((r, i) => (
                <span className="av-hon__sheet" key={r.slug} style={i === 0 ? { zIndex: 1 } : undefined}>
                  <Image src={src(r.cert)} alt="" fill sizes="(max-width: 900px) 50vw, 18vw" />
                </span>
              ))}
            </button>
            <div className="av-hon__cap" aria-live="polite">
              <p>{it.team}</p>
              <h3>{it.title}</h3>
            </div>
          </div>
          <div className="av-web__pick" role="group" aria-label={t.label}>
            {RECOGNITIONS.map((r, i) => (
              <button key={r.slug} type="button" aria-pressed={i === at} aria-label={info(r.slug).title} onClick={() => show(i)}>
                <Image src={src(r.cert)} alt="" width={46} height={65} />
              </button>
            ))}
          </div>
        </div>

        <div className="av-web__side av-web__side--a">
          <h3 className="av-web__h">{t.services}</h3>
          <ul>
            {SERVICE_NODES.map((s) => (
              <li key={s.slug} className="av-node" data-key={s.slug} data-on={cur.services.includes(s.slug)}>
                <a href={href(!s.page ? "#heart" : SHOW_DEPARTMENTS ? `/departments/${s.page}` : "#services")}>
                  <Icon name={s.icon} size={24} />
                  {s[locale]}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="av-web__side av-web__side--b">
          <h3 className="av-web__h">{t.doctors}</h3>
          <ul>
            {docs.map((d) => (
              <li key={d.key} className="av-node" data-key={d.key} data-on={cur.doctors.includes(d.key)}>
                <a href={href("#book")}>
                  <Icon name={d.icon} size={24} />
                  {d.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <dialog className="cert" ref={dialog} aria-labelledby="av-cert" onClose={() => getLenis()?.start()} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
        <div className="cert__in">
          <div className="cert__mat">
            <Image src={src(cur.cert)} alt={`${t.certificate}: ${it.title}`} fill sizes="(max-width: 900px) 90vw, 40vw" />
          </div>
          <div className="cert__cap">
            <span className="wall__year">{it.year}</span>
            <p className="cert__title" id="av-cert">
              {it.title}
            </p>
            <p className="wall__body">{it.team}</p>
          </div>
          <button type="button" className="cert__close" onClick={() => dialog.current?.close()} aria-label={t.close}>
            <Icon name="close" size={22} />
          </button>
        </div>
      </dialog>
    </section>
  );
}
