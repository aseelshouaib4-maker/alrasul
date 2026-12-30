"use client";

import { useEffect, useRef, useState } from "react";
import { portfolioDictionaries, type Portfolio } from "@/lib/portfolio";
import { useSite } from "../SiteContext";
import { SecHead } from "../about/parts";
import { HERO_IMAGES } from "@/lib/testImages";
import { Cta, Photo } from "../ui";
import { Icon } from "../icons";
import { DatePicker, ListPicker } from "../Pickers";
import { pad } from "../media/parts";

/** The booking has two designs: true, a white form on the hospital's photo, everything a tap away; false, the earlier turquoise side. */
const PHOTO: boolean = true;
/** How many of the doctor's next clinic days are offered. */
const DAYS = 6;

type Key = "service" | "date" | "name" | "phone";

/**
 * 06 Book Appointment: the homepage's booking with the doctor already chosen.
 * The form asks for four things: the service and the day are picked from what is
 * there (without known clinic days, from the calendar), the name and the phone
 * are typed. The prototype sends nothing: it confirms here.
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
  const form = useRef<HTMLFormElement>(null);
  // The doctor's next clinic days, from tomorrow: worked out here, as the page itself is built ahead of time.
  const [next, setNext] = useState<Date[]>([]);
  useEffect(() => {
    if (!p.weekdays.length) return;
    const from = new Date();
    const all = Array.from({ length: DAYS * 7 }, (_, i) => new Date(from.getFullYear(), from.getMonth(), from.getDate() + i + 1));
    setNext(all.filter((d) => p.weekdays.includes(d.getDay())).slice(0, DAYS));
  }, [p.weekdays]);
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
    const first = missing[0];
    if (first) (field[first].current ?? form.current?.querySelector<HTMLInputElement>(`[name="ap-${first}"]`))?.focus();
    else setSent(true);
  };
  const again = () => {
    setService("");
    setDate("");
    setTried(false);
    setSent(false);
  };

  const lang = locale === "ar" ? "ar-LB-u-nu-latn" : "en-GB";
  const thanks = (
    <div className="cform cform--done">
      <Icon name="check" size={23} />
      <p className="wrt__thanks" ref={done} tabIndex={-1} role="status">
        {t.sent}
      </p>
      <button type="button" className="tlink" onClick={again}>
        {t.again}
      </button>
    </div>
  );
  const calendar = (
    <DatePicker
      name="date"
      label={b.date}
      placeholder={b.datePh}
      value={date}
      locale={lang}
      prevLabel={b.prevMonth}
      nextLabel={b.nextMonth}
      onChange={setDate}
      invalid={no("date")}
      triggerRef={dateBtn}
    />
  );
  const typed = (
    <>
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
    </>
  );

  if (PHOTO)
    return (
      <section className="vst" id="appointment">
        <div className="vst__photo" data-parallax="" aria-hidden>
          <Photo src={HERO_IMAGES[1]} sizes="100vw" />
        </div>
        <div className="vst__side">
          <SecHead index={index} label={t.label} lines={t.lines} />
          <div data-reveal="">
            <p className="vst__name">{p.doctor.name}</p>
            <p>{p.doctor.roles.join(and)}</p>
          </div>
        </div>
        <div className="vst__form" data-reveal="">
          {sent ? (
            thanks
          ) : (
            <form className="cform" ref={form} onSubmit={submit} noValidate aria-label={t.label}>
              <fieldset className="vst__pick" aria-describedby={no("service") ? "ap-service-bad" : undefined}>
                <legend>{t.service}</legend>
                <div className="vst__opts">
                  {p.services.map((s) => (
                    <label key={s.name} className="vst__opt">
                      <input type="radio" name="ap-service" value={s.name} checked={service === s.name} onChange={() => setService(s.name)} />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
                {bad("service")}
              </fieldset>
              {p.weekdays.length > 0 ? (
                <fieldset className="vst__pick" aria-describedby={no("date") ? "ap-date-bad" : undefined}>
                  <legend>{t.day}</legend>
                  <div className="vst__opts vst__days">
                    {next.map((d) => {
                      const v = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
                      return (
                        <label key={v} className="vst__opt">
                          <input type="radio" name="ap-date" value={v} checked={date === v} onChange={() => setDate(v)} />
                          <span>
                            {portfolioDictionaries[locale].week[d.getDay()]}
                            <b>{d.getDate()}</b>
                            {d.toLocaleDateString(lang, { month: "short" })}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {bad("date")}
                </fieldset>
              ) : (
                <div className="cform__field cform__field--wide af--role">
                  {calendar}
                  {bad("date")}
                </div>
              )}
              {typed}
              <div className="cform__field--wide vst__acts">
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
          thanks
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
              {calendar}
              {bad("date")}
            </div>
            {typed}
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
