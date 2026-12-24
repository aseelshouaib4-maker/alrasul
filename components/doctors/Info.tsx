"use client";

import { useEffect, useId, useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { portfolioDictionaries, type Portfolio } from "@/lib/portfolio";
import { departmentsDictionaries } from "@/lib/departments";
import { DOCTOR_CUTS } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { BrandLabel, Cta } from "../ui";
import { Title, useAbout } from "../about/parts";
import { Outline } from "../departments/DoctorList";

/**
 * 01 Info: the doctor, set as Find a doctor is (app/departments.css, .fd): the
 * name on the light tint, the doctor standing at the far side among the site's
 * own graphics, and what a patient asks first on the white strip cut into the
 * foot. It holds still while the next section rises over it.
 */
export function Info({ p, onBook }: { p: Portfolio; onBook: (e: React.MouseEvent) => void }) {
  const { locale, rtl, ready } = useSite();
  const t = portfolioDictionaries[locale];
  const common = useAbout().common;
  const root = useRef<HTMLElement>(null);
  const clip = useId();
  const d = p.doctor;
  const cut = DOCTOR_CUTS[d.photo ?? ""];
  const and = locale === "ar" ? "، " : ", ";
  const facts = [
    d.years && { label: t.info.years, value: String(d.years), big: true },
    p.days.length > 0 && { label: t.info.days, value: p.days.join(and) },
    p.languages.length > 0 && { label: t.info.languages, value: p.languages.join(and) },
    { label: t.info.where, value: t.info.clinics },
  ].filter((x) => !!x);

  // Taller than the screen, it is held by its foot, so all of it is seen before the next section covers it.
  useEffect(() => {
    const el = root.current!;
    const hold = () => el.style.setProperty("--hold", `${Math.min(0, innerHeight - el.offsetHeight)}px`);
    hold();
    const ro = new ResizeObserver(hold);
    ro.observe(el);
    addEventListener("resize", hold);
    return () => {
      ro.disconnect();
      removeEventListener("resize", hold);
    };
  }, []);

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline({ delay: 0.2, defaults: { ease: "expo.out", duration: 1.2 } })
          .from(".fd__block", { scaleY: 0, transformOrigin: "50% 100%", ease: "expo.inOut", duration: 1.1 }, 0)
          .from(".fd__who", { yPercent: 12, autoAlpha: 0 }, 0.5)
          .from(".fd__frame", { x: rtl ? -40 : 40, autoAlpha: 0 }, 0.7)
          .from(".pi__in", { y: 24, autoAlpha: 0, stagger: 0.08 }, 0.6)
          .from(".fd__dots", { autoAlpha: 0 }, 0.9)
          .from(".fd__stats > div", { y: 24, autoAlpha: 0, stagger: 0.08 }, 0.8);
      });
    },
    { scope: root, dependencies: [ready, rtl], revertOnUpdate: true },
  );

  return (
    <section className="fd pi" id="info" ref={root}>
      <div className="fd__copy">
        <nav className="drs__crumbs" aria-label={common.breadcrumb}>
          <ol>
            <li>
              <a href={`/${locale}`}>{common.home}</a>
            </li>
            <li>
              <a href={`/${locale}/departments`}>{departmentsDictionaries[locale].title}</a>
            </li>
            <li>
              <span aria-current="page">{d.name}</span>
            </li>
          </ol>
        </nav>
        <BrandLabel index="01">{t.info.label}</BrandLabel>
        <Title as="h1" lines={[d.name]} className="h2" dir={/[\u0600-\u06ff]/.test(d.name) ? "rtl" : "ltr"} />
        <p className="pi__role pi__in">{d.roles.join(and)}</p>
        <div className="pi__in">
          <Cta href="#appointment" onClick={onBook} reveal="none">
            {t.book}
          </Cta>
        </div>
      </div>
      <div className="fd__art" aria-hidden>
        <span className="fd__dots" />
        <span className="fd__block" />
        <span className="fd__frame" />
        {cut ? (
          <svg className="fd__who" viewBox={cut.box} preserveAspectRatio="xMidYMax meet">
            <clipPath id={clip}>
              <path d={cut.outline} />
            </clipPath>
            <image href={d.photo} width="1600" height={cut.h} clipPath={`url(#${clip})`} />
          </svg>
        ) : (
          <span className="fd__who pi__none">
            <Outline />
          </span>
        )}
      </div>
      <dl className="fd__stats">
        {facts.map((x) => (
          <div key={x.label} data-big={"big" in x || undefined}>
            <dt>{x.label}</dt>
            <dd>{x.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
