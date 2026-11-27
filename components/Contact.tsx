"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { useSite } from "./SiteContext";
import { Arrow, Eyebrow, Lines, LogoMark } from "./ui";
import { Fi } from "./icons";
import Stethoscope from "./Stethoscope";

function MessageForm() {
  const { t } = useSite();
  const f = t.contact.form;
  const [sent, setSent] = useState(false);
  return (
    <form
      className="cform"
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <div className="cform__head">
        <h3 className="cform__title">{f.title}</h3>
        <p className="cform__sub">{f.sub}</p>
      </div>
      <span className="cform__rule" aria-hidden />

      {sent ? (
        <div className="cform__done" role="status">
          <Fi name="check-circle" size={24} />
          <p>{f.sent}</p>
          <button type="button" className="link" onClick={() => setSent(false)}>
            {f.again}
          </button>
        </div>
      ) : (
        <div className="cform__grid">
          <label className="cform__field">
            <span>{f.name}</span>
            <input name="name" autoComplete="name" placeholder={f.namePh} required />
          </label>
          <label className="cform__field">
            <span>{f.phone}</span>
            <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder={f.phonePh} dir="ltr" />
          </label>
          <label className="cform__field cform__field--wide">
            <span>{f.email}</span>
            <input name="email" type="email" autoComplete="email" placeholder={f.emailPh} dir="ltr" required />
          </label>
          <label className="cform__field cform__field--wide">
            <span>{f.topic}</span>
            <select name="topic" defaultValue={f.topics[0]}>
              {f.topics.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label className="cform__field cform__field--wide">
            <span>{f.message}</span>
            <textarea name="message" rows={4} placeholder={f.messagePh} required />
          </label>
          <button className="cform__send" type="submit">
            {f.send}
            <Fi name="paper-plane" size={16} />
          </button>
        </div>
      )}
    </form>
  );
}

export default function Contact() {
  const { t, locale, scrollTo } = useSite();
  const c = t.contact;
  const f = t.footer;
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // The stethoscope draws itself in: ink and core strokes together, then the solid parts.
        const art = root.current!.querySelector(".contact__art")!;
        gsap
          .timeline({ scrollTrigger: { trigger: art, start: "top 85%", once: true } })
          .fromTo(art.querySelectorAll(".steth__ink, .steth__core"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut", stagger: 0.04 })
          .fromTo(art.querySelectorAll(".steth__part"), { autoAlpha: 0, scale: 0.6, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.8, ease: "back.out(1.6)", stagger: 0.12 }, 0.9);

        gsap.from(".contact__channel", {
          y: 24,
          autoAlpha: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".contact__channels", start: "top 85%" },
        });
        gsap.from(".cform", {
          y: 50,
          autoAlpha: 0,
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: ".cform", start: "top 88%" },
        });
        gsap.from(".foot__word .mask__in", {
          yPercent: 100,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: { trigger: ".foot__word", start: "top bottom", end: "bottom bottom", scrub: true },
        });
      });
    },
    { scope: root },
  );

  const channels = [
    { icon: "ambulance", label: `${c.emergency} · ${c.emergencyNote}`, value: c.emergencyNum, href: `tel:${c.emergencyNum}`, urgent: true },
    { icon: "phone-call", label: c.appointments, value: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}`, ltr: true },
    { icon: "envelope", label: c.emailLabel, value: c.email, href: `mailto:${c.email}`, ltr: true },
    { icon: "marker", label: c.visit, value: c.address, href: "#", extra: c.directions },
  ];

  return (
    <section className="contact" id="contact" ref={root}>
      <div className="contact__wrap">
        <div className="contact__left">
          <Eyebrow index="07">{c.eyebrow}</Eyebrow>
          <Lines lines={[c.title]} className="h2 contact__title" />
          <p className="contact__sub">{c.sub}</p>

          <ul className="contact__channels">
            {channels.map((ch) => (
              <li key={ch.icon} className="contact__channel" data-urgent={ch.urgent || undefined}>
                <span className="contact__ico">
                  <Fi name={ch.icon} size={18} />
                </span>
                <span className="contact__ch-body">
                  <span className="contact__ch-label">{ch.label}</span>
                  <a href={ch.href} className="contact__ch-value" dir={ch.ltr ? "ltr" : undefined}>
                    {ch.value}
                  </a>
                  {ch.extra && (
                    <a href="#" className="link contact__ch-extra">
                      {ch.extra} <Arrow />
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ul>

          <div className="contact__art">
            <Stethoscope className="steth" />
          </div>
        </div>

        <MessageForm />
      </div>

      <footer className="foot tone-foot">
        <div className="foot__cols">
          <div className="foot__brand">
            <LogoMark full height={72} />
            {locale === "en" && <p>{t.name}</p>}
          </div>
          {f.groups.map((g) => (
            <div key={g.title} className="foot__col">
              <p className="foot__title">{g.title}</p>
              {g.links.map((l) => (
                <a key={l} href="#">
                  {l}
                </a>
              ))}
            </div>
          ))}
        </div>

        <p className="foot__word" aria-hidden>
          {f.wordmark.map((w) => (
            <span className="mask" key={w}>
              <span className="mask__in">{w}</span>
            </span>
          ))}
        </p>

        <div className="foot__bar">
          <span>{f.rights}</span>
          <button onClick={() => scrollTo(0)} className="link">
            {t.common.backTop} <Arrow className="arrow--up" />
          </button>
        </div>
      </footer>
    </section>
  );
}
