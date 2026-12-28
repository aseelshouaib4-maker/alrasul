"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { DEPARTMENTS } from "@/lib/doctors";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta } from "./ui";
import { Icon } from "./icons";
import { DatePicker, ListPicker, type Option } from "./Pickers";

/**
 * Booking widget: department, doctor, day and phone, confirmed by a call-back.
 * It sits at the foot of the hero, inside it, so it stays fixed with the hero
 * while the page slides up over both.
 */
export default function Booking() {
  const { t, locale, ready } = useSite();
  const b = t.hero.booking;
  const root = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(false);
  const [dept, setDept] = useState("");
  const [doctor, setDoctor] = useState("");
  const [date, setDate] = useState("");
  // A service arrived with (from its own page). A test or session has no doctor to
  // choose, so the form asks only for the day and a phone number.
  const [service, setService] = useState<{ name: string; key: string } | null>(null);
  const [error, setError] = useState<"dept" | "date" | null>(null);
  const deptBtn = useRef<HTMLButtonElement>(null);
  const dateBtn = useRef<HTMLButtonElement>(null);

  // A link from a doctor's card ("/en?doctor=norma-bazzi#book") arrives with that
  // doctor and their department chosen. The page is static, so the address is read
  // here, and the directory is only fetched for such a link. A doctor this language
  // does not list leaves the form empty.
  useEffect(() => {
    const slug = new URLSearchParams(location.search).get("doctor");
    if (!slug) return;
    let gone = false;
    import("@/lib/directory")
      .then(({ directory }) => {
        const name = directory(locale).find((d) => d.slug === slug)?.name;
        const i = name ? DEPARTMENTS.findIndex((d) => d.doctors[locale].includes(name)) : -1;
        if (gone || i < 0) return;
        setDept(String(i));
        setDoctor(`${i}|${name}`);
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [locale]);

  // The same from a service's page ("/en?service=imaging/mri#book"). A visit to a
  // doctor opens on that specialty, where it has only one, with the doctors to choose from.
  useEffect(() => {
    const key = new URLSearchParams(location.search).get("service");
    if (!key) return;
    let gone = false;
    import("@/lib/servicePage")
      .then(({ serviceOf }) => {
        const [dept, slug] = key.split("/");
        const s = serviceOf(locale, dept, slug ?? "");
        if (gone || !s) return;
        if (s.by === "team") setService({ name: s.name, key });
        else if (s.by === "doctor" && s.roles.length === 1) setDept(String(DEPARTMENTS.findIndex((d) => d[locale] === s.roles[0])));
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, [locale]);

  useGSAP(
    () => {
      if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.75 })
        .from(".book__in", { y: 56, autoAlpha: 0, duration: 1.3, ease: "expo.out" })
        .from(".bw__field, .bw__submit", { y: 14, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.06 }, 0.25);
    },
    { dependencies: [ready], scope: root },
  );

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
    <div className="book" ref={root}>
      <div className="book__card">
        <form
          className="book__in bw"
          id="book"
          aria-labelledby="book-title"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            if (!dept && !service) {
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
          <div className="bw__head">
            <BrandLabel as="h2" reveal={false} className="bw__title">
              <span id="book-title">{b.title}</span>
            </BrandLabel>
            <p className="bw__sub" role={error ? "alert" : undefined} data-error={error ? true : undefined}>
              {error === "dept" ? b.deptRequired : error === "date" ? b.dateRequired : b.sub}
            </p>
          </div>

          {sent ? (
            <div className="bw__done" role="status">
              <Icon name="check" size={20} />
              <p>{b.sent}</p>
              <button
                type="button"
                className="tlink"
                onClick={() => {
                  setSent(false);
                  setService(null);
                  setDept("");
                  setDoctor("");
                  setDate("");
                }}
              >
                {b.again}
              </button>
            </div>
          ) : (
            <div className="bw__row" data-service={service ? true : undefined}>
              {service ? (
                <button type="button" className="bw__field bw__service" onClick={() => setService(null)} title={b.change}>
                  <input type="hidden" name="service" value={service.key} />
                  <span className="bw__label">
                    <Icon name="stethoscope" size={14} />
                    {b.service}
                  </span>
                  <span className="bw__value">{service.name}</span>
                  <span className="bw__change">{b.change}</span>
                </button>
              ) : (
                <>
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
                    icon="doctor"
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
                </>
              )}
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
              <label className="bw__field bw__field--input">
                <span className="bw__label">
                  <Icon name="phone" size={14} />
                  {b.phone}
                </span>
                <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={b.phonePh} required dir="ltr" />
              </label>
              <Cta type="submit" reveal="none" className="bw__submit">
                {b.submit}
              </Cta>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
