"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Arrow } from "./ui";
import { Fi } from "./icons";

/** Glass booking widget: department, doctor, date and phone, confirmed by a call-back. */
function BookingWidget() {
  const { t } = useSite();
  const b = t.hero.booking;
  const [sent, setSent] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);

  // Set "today" on the client only, so server and client markup match.
  useEffect(() => {
    if (dateRef.current) dateRef.current.min = new Date().toISOString().slice(0, 10);
  }, [sent]);

  return (
    <form
      className="bookw"
      onSubmit={(e) => {
        e.preventDefault();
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
          <button type="button" className="link" onClick={() => setSent(false)}>
            {b.again}
          </button>
        </div>
      ) : (
        <div className="bookw__row">
          <label className="bookw__field">
            <span className="bookw__label">
              <Fi name="stethoscope" size={14} />
              {b.department}
            </span>
            <select required defaultValue={t.services.items[0].name}>
              {t.services.items.map((s) => (
                <option key={s.name}>{s.name}</option>
              ))}
            </select>
          </label>
          <label className="bookw__field">
            <span className="bookw__label">
              <Fi name="user-md" size={14} />
              {b.doctor}
            </span>
            <select defaultValue="">
              <option value="">{b.anyDoctor}</option>
            </select>
          </label>
          <label className="bookw__field">
            <span className="bookw__label">
              <Fi name="calendar" size={14} />
              {b.date}
            </span>
            <input ref={dateRef} type="date" required />
          </label>
          <label className="bookw__field">
            <span className="bookw__label">
              <Fi name="phone-call" size={14} />
              {b.phone}
            </span>
            <input type="tel" inputMode="tel" autoComplete="tel" placeholder={b.phonePh} required dir="ltr" />
          </label>
          <button className="bookw__submit" type="submit">
            {b.submit}
            <Arrow />
          </button>
        </div>
      )}
      <p className="bookw__note">{b.note}</p>
    </form>
  );
}

export default function Hero() {
  const { t, ready } = useSite();
  const h = t.hero;
  const root = useRef<HTMLElement>(null);

  // Intro only: the copy, the logo and the booking widget arrive in turn.
  // (The hospital photo is revealed on scroll in the Showcase section below.)
  useGSAP(
    () => {
      if (!ready || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline({ delay: 0.15 })
        .from(".hero__eyebrow", { y: 20, autoAlpha: 0, duration: 1, ease: "expo.out" }, 0.3)
        .from(".hero__title .mask__in", { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.1 }, 0.35)
        .from(".hero__text", { y: 24, autoAlpha: 0, duration: 1.1, ease: "expo.out" }, 0.6)
        .from(".hero__logo", { y: 30, autoAlpha: 0, duration: 1.4, ease: "expo.out" }, 0.45)
        .from(".hero__book-in", { y: 60, autoAlpha: 0, duration: 1.3, ease: "expo.out" }, 0.75)
        .from(".bookw__field, .bookw__submit", { y: 16, autoAlpha: 0, duration: 0.9, ease: "expo.out", stagger: 0.06 }, 0.95)
        .from(".hero__scroll", { autoAlpha: 0, duration: 0.8 }, 1.2);
    },
    { dependencies: [ready], scope: root },
  );

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero__grid">
        <div className="hero__content">
          <p className="hero__eyebrow">
            <span className="hero__eyebrow-dot" aria-hidden />
            {h.eyebrow}
          </p>
          <h1 className="hero__title">
            <span className="mask">
              <span className="mask__in">{h.title[0]}</span>
            </span>
            <span className="mask">
              <span className="mask__in hero__accent">{h.title[1]}</span>
            </span>
          </h1>
          <p className="hero__text">{h.text}</p>
        </div>
        <div className="hero__logo">
          <Image src="/brand/rah-mark.png" alt={t.name} width={397} height={316} priority sizes="(max-width: 900px) 70vw, 36vw" />
        </div>
      </div>

      <div className="hero__book">
        <div className="hero__book-in">
          <BookingWidget />
        </div>
      </div>

      <p className="hero__scroll" aria-hidden>
        <span className="hero__scroll-line" />
        {h.scroll}
      </p>
    </section>
  );
}
