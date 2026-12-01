"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK, DESKTOP } from "@/lib/gsap";
import { DEPARTMENTS } from "@/lib/doctors";
import { useSite } from "./SiteContext";
import { Arrow } from "./ui";
import { Fi } from "./icons";
import { DatePicker, ListPicker, type Option } from "./Pickers";

/** Glass booking widget: department, doctor, day and phone, confirmed by a call-back. */
function BookingWidget() {
  const { t, locale } = useSite();
  const b = t.hero.booking;
  const [sent, setSent] = useState(false);
  const [dept, setDept] = useState("");
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<"dept" | "date" | null>(null);
  const deptBtn = useRef<HTMLButtonElement>(null);
  const dateBtn = useRef<HTMLButtonElement>(null);

  const collator = useMemo(() => new Intl.Collator(locale), [locale]);
  const deptOptions: Option[] = useMemo(
    () =>
      DEPARTMENTS.map((d, i) => ({ value: String(i), label: d[locale] }))
        .filter((o) => o.label)
        .sort((x, y) => collator.compare(x.label, y.label)),
    [locale, collator],
  );
  // With a department chosen, list its doctors; otherwise every doctor, with
  // their department as a hint. Picking a doctor fills in the department.
  const doctorOptions: Option[] = useMemo(() => {
    const any = { value: "", label: b.anyDoctor };
    const pool = dept ? [Number(dept)] : DEPARTMENTS.map((_, i) => i);
    const docs = pool.flatMap((i) =>
      DEPARTMENTS[i].doctors[locale].map((n) => ({ value: `${i}|${n}`, label: n, hint: dept ? undefined : DEPARTMENTS[i][locale] })),
    );
    return [any, ...docs.sort((x, y) => collator.compare(x.label, y.label))];
  }, [dept, locale, collator, b.anyDoctor]);

  const dateLocale = locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB";

  return (
    <form
      className="bookw"
      aria-label={b.title}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (!dept) {
          setError("dept");
          deptBtn.current?.focus();
          return;
        }
        if (!date) {
          setError("date");
          dateBtn.current?.focus();
          return;
        }
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        setError(null);
        setSent(true);
      }}
    >
      <div className="bookw__head">
        <span className="bookw__badge">
          <Fi name="calendar-clock" size={20} />
        </span>
        <div>
          <p className="bookw__title">{b.title}</p>
          <p className="bookw__sub">{b.sub}</p>
        </div>
      </div>

      {sent ? (
        <div className="bookw__done" role="status">
          <Fi name="check-circle" size={22} />
          <p>{b.sent}</p>
          <button
            type="button"
            className="link"
            onClick={() => {
              setSent(false);
              setDept("");
              setDoctor("");
              setDate("");
            }}
          >
            {b.again}
          </button>
        </div>
      ) : (
        <div className="bookw__row">
          <ListPicker
            name="department"
            label={b.department}
            icon="stethoscope"
            placeholder={b.departmentPh}
            value={dept}
            options={deptOptions}
            searchLabel={b.searchDept}
            emptyText={b.noResults}
            invalid={error === "dept"}
            triggerRef={deptBtn}
            onChange={(v) => {
              setDept(v);
              if (doctor && !doctor.startsWith(`${v}|`)) setDoctor("");
              if (error === "dept") setError(null);
            }}
          />
          <ListPicker
            name="doctor"
            label={b.doctor}
            icon="user-md"
            placeholder={b.doctorPh}
            value={doctor}
            options={doctorOptions}
            searchLabel={b.searchDoctor}
            emptyText={b.noResults}
            onChange={(v) => {
              setDoctor(v);
              if (v) {
                setDept(v.split("|")[0]);
                if (error === "dept") setError(null);
              }
            }}
          />
          <DatePicker
            name="date"
            label={b.date}
            placeholder={b.datePh}
            value={date}
            locale={dateLocale}
            prevLabel={b.prevMonth}
            nextLabel={b.nextMonth}
            invalid={error === "date"}
            triggerRef={dateBtn}
            onChange={(v) => {
              setDate(v);
              if (error === "date") setError(null);
            }}
          />
          <label className="bookw__field bookw__field--input">
            <span className="bookw__label">
              <Fi name="phone-call" size={14} />
              {b.phone}
            </span>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={b.phonePh} required dir="ltr" />
          </label>
          <button className="bookw__submit btn-glass btn-glass--primary" type="submit">
            {b.submit}
            <Arrow />
          </button>
        </div>
      )}
      <p className="bookw__note" role={error ? "alert" : undefined} data-error={error ? true : undefined}>
        {error === "dept" ? b.deptRequired : error === "date" ? b.dateRequired : b.note}
      </p>
    </form>
  );
}

/**
 * Full-bleed banner. The hospital photo fills the screen, a frosted band on the
 * reading side keeps the copy legible, and scrolling steps through three short
 * messages (pinned and scrubbed on desktop; tap the markers on small screens).
 */
export default function Hero() {
  const { t, ready, scrollTo } = useSite();
  const h = t.hero;
  const n = h.slides.length;
  const root = useRef<HTMLElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);

  // Intro, after the preloader.
  useGSAP(
    () => {
      if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.1 })
        .from(".hero__media", { scale: 1.12, duration: 2.2, ease: "expo.out" }, 0)
        .from(".hero__veil", { autoAlpha: 0, duration: 1.2 }, 0.2)
        .from(".hero__eyebrow", { y: 20, autoAlpha: 0, duration: 1, ease: "expo.out" }, 0.35)
        .from(".hero__slide:first-child .mask__in", { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1 }, 0.4)
        .from(".hero__slide:first-child .hero__text", { y: 24, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 0.65)
        .from(".hero__ticks", { autoAlpha: 0, duration: 0.8 }, 0.9)
        .from(".hero__book-in", { y: 60, autoAlpha: 0, duration: 1.3, ease: "expo.out" }, 0.75)
        .from(".bookw__field, .bookw__submit", { y: 16, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.06 }, 0.95);
    },
    { dependencies: [ready], scope: root },
  );

  // Desktop: pin the banner; each step fades the old message up and out and
  // slides the next one in line by line.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${DESKTOP}`, () => {
        const slides = gsap.utils.toArray<HTMLElement>(".hero__slide");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: ".hero__stage",
            start: "top top",
            end: () => `+=${innerHeight * (n - 1) * 0.9}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            snap: { snapTo: 1 / (n - 1), duration: { min: 0.25, max: 0.7 }, ease: "power2.inOut", delay: 0.08 },
            onUpdate: (self) => {
              const i = Math.round(self.progress * (n - 1));
              if (i !== activeRef.current) {
                activeRef.current = i;
                setActive(i);
              }
            },
          },
        });
        st.current = tl.scrollTrigger ?? null;
        tl.fromTo(".hero__media-in", { scale: 1.08 }, { scale: 1, duration: n - 1 }, 0);
        slides.forEach((slide, i) => {
          if (i === 0) return;
          const at = i - 1;
          tl.fromTo(slides[i - 1], { autoAlpha: 1, y: 0, filter: "blur(0px)" }, { autoAlpha: 0, y: -28, filter: "blur(6px)", duration: 0.35, immediateRender: false }, at + 0.15)
            .fromTo(slide, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, at + 0.45)
            .fromTo(slide.querySelectorAll(".mask__in"), { yPercent: 110 }, { yPercent: 0, duration: 0.4, stagger: 0.08, ease: "power3.out" }, at + 0.45)
            .fromTo(slide.querySelector(".hero__text"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, at + 0.6);
        });
        return () => {
          st.current = null;
        };
      });
    },
    { scope: root },
  );

  const jump = (i: number) => {
    const trigger = st.current;
    if (trigger) scrollTo(trigger.start + ((trigger.end - trigger.start) * i) / (n - 1));
    else setActive(i);
  };

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero__stage">
        <div className="hero__media">
          <div className="hero__media-in">
            <Image src="/images/hospital-photo.webp" alt={h.photoAlt} fill priority sizes="100vw" className="hero__img" />
          </div>
        </div>
        <div className="hero__veil" aria-hidden />

        <div className="hero__side">
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden />
            {h.eyebrow}
          </p>
          <div className="hero__slides">
            {h.slides.map((s, i) => {
              const Tag = i === 0 ? "h1" : "p";
              return (
                <div className="hero__slide" key={i} data-active={active === i}>
                  <Tag className="hero__title">
                    <span className="mask">
                      <span className="mask__in">{s.title[0]}</span>
                    </span>
                    <span className="mask">
                      <span className="mask__in hero__accent">{s.title[1]}</span>
                    </span>
                  </Tag>
                  <p className="hero__text">{s.text}</p>
                </div>
              );
            })}
          </div>
          <div className="hero__ticks" role="group" aria-label={h.slidesLabel}>
            {h.slides.map((s, i) => (
              <button
                key={i}
                type="button"
                className="hero__tick"
                data-active={active === i}
                aria-label={s.title.join(" ")}
                aria-current={active === i ? "step" : undefined}
                onClick={() => jump(i)}
              >
                <span />
              </button>
            ))}
            <span className="hero__count" aria-hidden>
              {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </div>
        </div>

        <div className="hero__book">
          <div className="hero__book-in">
            <BookingWidget />
          </div>
        </div>
      </div>
    </section>
  );
}
