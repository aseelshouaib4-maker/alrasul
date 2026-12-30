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

/** The opening has two designs: true, everything on a glass panel in front of the doctor, on one screen; false, the earlier one with a white strip at its foot. */
const GLASS: boolean = true;

/**
 * 01 Info. As Find a doctor's glass: the doctor in the middle on the turquoise,
 * and in front of them the name, the specialty and what a patient asks first,
 * with the way to book at the end of the same bar. It is one screen high, so
 * nothing waits below the fold, and holds still while the next section rises over it.
 *
 * The earlier design: the doctor, set as Find a doctor was (app/departments.css, .fd): the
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
        if (GLASS) {
          gsap
            .timeline({ delay: 0.2, defaults: { ease: "expo.out", duration: 1.3 } })
            .from(".fg__who", { yPercent: 8, autoAlpha: 0 }, 0)
            .from(".pi__glass", { y: 70, autoAlpha: 0 }, 0.3)
            .from(".pi__role", { y: 20, autoAlpha: 0 }, 0.7)
            .from(".pi__facts > div", { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.75);
          return;
        }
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

  const crumbs = (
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
  );
  const title = <Title as="h1" lines={[d.name]} className="h2" dir={/[\u0600-\u06ff]/.test(d.name) ? "rtl" : "ltr"} />;
  const who = (cls: string) =>
    cut ? (
      <svg className={cls} viewBox={cut.box} preserveAspectRatio="xMidYMax meet" aria-hidden>
        <clipPath id={clip}>
          <path d={cut.outline} />
        </clipPath>
        <image href={d.photo} width="1600" height={cut.h} clipPath={`url(#${clip})`} />
      </svg>
    ) : (
      <span className={`${cls} pi__none`} aria-hidden>
        <Outline />
      </span>
    );

  if (GLASS)
    return (
      <section className="fg pi pi--glass" id="info" ref={root}>
        {crumbs}
        {cut ? (
          who("fg__who")
        ) : (
          // No photo yet: the guide's plain figure, its shoulders clear of the glass.
          <svg className="fg__who pi__plain" viewBox="0 35 200 400" aria-hidden>
            <circle cx="100" cy="72" r="35" />
            <path d="M38 435V182a62 62 0 0 1 124 0v253Z" />
          </svg>
        )}
        <div className="fg__panel pi__glass">
          <div>
            <BrandLabel index="01">{t.info.label}</BrandLabel>
            {title}
            <p className="pi__role">{d.roles.join(and)}</p>
          </div>
          <div className="pi__bar">
            <dl className="pi__facts">
              {facts.map((x) => (
                <div key={x.label}>
                  <dt>{x.label}</dt>
                  <dd>{x.value}</dd>
                </div>
              ))}
            </dl>
            <Cta href="#appointment" onClick={onBook} reveal="none">
              {t.book}
            </Cta>
          </div>
        </div>
      </section>
    );

  return (
    <section className="fd pi" id="info" ref={root}>
      <div className="fd__copy">
        {crumbs}
        <BrandLabel index="01">{t.info.label}</BrandLabel>
        {title}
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
        {who("fd__who")}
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
