"use client";

import { useEffect, useRef, useState } from "react";
import { portfolioDictionaries, type Portfolio } from "@/lib/portfolio";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { Cta } from "../ui";
import { Icon } from "../icons";
import { DatePicker, ListPicker } from "../Pickers";

type Key = "service" | "date" | "name" | "phone";

/**
 * 06 Book Appointment: the homepage's booking with the doctor already chosen.
 * The turquoise side says with whom and when; the form asks for four things. The
 * prototype sends nothing: it confirms here.
 */
export function Appointment({ p, index, service, setService, ground }: { p: Portfolio; index: string; service: string; setService: (v: string) => void; ground: React.ReactNode }) {
  const { locale, t: site } = useSite();
  const t = portfolioDictionaries[locale].appointment;
  const info = portfolioDictionaries[locale].info;
  const b = site.hero.booking;
  const and = locale === "ar" ? "، " : ", ";
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLParagraphElement>(null);
  const serviceBtn = useRef<HTMLButtonElement>(null);
  const dateBtn = useRef<HTMLButtonElement>(null);
  const nameIn = useRef<HTMLInputElement>(null);
  const phoneIn = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
  }, [sent]);

  const value: Record<Key, string> = { service, date, name: name.trim(), phone: phone.trim() };
  const field = { service: serviceBtn, date: dateBtn, name: nameIn, phone: phoneIn };
  const missing = (Object.keys(value) as Key[]).filter((k) => !value[k]);
  const no = (k: Key) => tried && missing.includes(k);
  const bad = (k: Key) =>
    no(k) && (
      <p className="wrt__bad" id={`ap-${k}-bad`}>
        {t.required}
      </p>
    );
  const aria = (k: Key) => ({ id: `ap-${k}`, "aria-invalid": no(k) || undefined, "aria-describedby": no(k) ? `ap-${k}-bad` : undefined });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (missing.length) field[missing[0]].current?.focus();
    else setSent(true);
  };
  const again = () => {
    setService("");
    setDate("");
    setTried(false);
    setSent(false);
  };

  return (
    <section className="apt" id="appointment">
      <div className="apt__side">
        {ground}
        <SecHead index={index} label={t.label} lines={t.lines} />
        <div className="apt__with" data-reveal="">
          <p className="apt__name">{p.doctor.name}</p>
          <p>{p.doctor.roles.join(and)}</p>
          {p.days.length > 0 && (
            <p className="apt__days">
              <Icon name="calendar" size={18} />
              <span>
                <span className="sr-only">{info.days}: </span>
                {p.days.join(and)}
              </span>
            </p>
          )}
        </div>
      </div>
      <div className="apt__form">
        {sent ? (
          <div className="cform cform--done">
            <Icon name="check" size={23} />
            <p className="wrt__thanks" ref={done} tabIndex={-1} role="status">
              {t.sent}
            </p>
            <button type="button" className="tlink" onClick={again}>
              {t.again}
            </button>
          </div>
        ) : (
          <form className="cform" onSubmit={submit} noValidate aria-label={t.label} data-reveal="">
            <div className="cform__field af--role">
              <ListPicker
                name="service"
                label={t.service}
                icon="stethoscope"
                placeholder={t.servicePh}
                value={service}
                options={p.services.map((s) => ({ value: s.name, label: s.name }))}
                onChange={setService}
                searchLabel={t.find}
                emptyText={b.noResults}
                invalid={no("service")}
                triggerRef={serviceBtn}
              />
              {bad("service")}
            </div>
            <div className="cform__field af--role">
              <DatePicker
                name="date"
                label={b.date}
                placeholder={b.datePh}
                value={date}
                locale={locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB"}
                prevLabel={b.prevMonth}
                nextLabel={b.nextMonth}
                onChange={setDate}
                invalid={no("date")}
                triggerRef={dateBtn}
              />
              {bad("date")}
            </div>
            <div className="cform__field">
              <label htmlFor="ap-name">
                <span>{t.name}</span>
              </label>
              <input {...aria("name")} ref={nameIn} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
              {bad("name")}
            </div>
            <div className="cform__field">
              <label htmlFor="ap-phone">
                <span>{b.phone}</span>
              </label>
              <input {...aria("phone")} ref={phoneIn} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" />
              {bad("phone")}
            </div>
            <div className="cform__field--wide apt__acts">
              <Cta type="submit" reveal="none">
                {t.submit}
              </Cta>
              <a className="tlink" href={`/${locale}/departments#find-doctor`}>
                {t.all}
              </a>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
