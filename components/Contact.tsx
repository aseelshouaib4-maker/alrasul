"use client";

import { useState } from "react";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines, LogoMark } from "./ui";
import { Icon } from "./icons";

function MessageForm() {
  const { t } = useSite();
  const f = t.contact.form;
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="cform cform--done" role="status">
        <Icon name="check" size={26} />
        <p>{f.sent}</p>
        <button type="button" className="tlink" onClick={() => setSent(false)}>
          {f.again}
        </button>
      </div>
    );
  }
  return (
    <form
      className="cform"
      aria-label={f.title}
      data-reveal=""
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
    >
      <label className="cform__field">
        <span>{f.name}</span>
        <input name="name" autoComplete="name" required />
      </label>
      <label className="cform__field">
        <span>{f.phone}</span>
        <input name="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" />
      </label>
      <label className="cform__field cform__field--wide">
        <span>{f.email}</span>
        <input name="email" type="email" autoComplete="email" dir="ltr" required />
      </label>
      <label className="cform__field cform__field--wide">
        <span>{f.message}</span>
        <textarea name="message" rows={3} required />
      </label>
      <Cta type="submit">{f.send}</Cta>
    </form>
  );
}

export default function Contact() {
  const { t, scrollTo } = useSite();
  const c = t.contact;
  const f = t.footer;

  return (
    <>
      <section className="contact sec" id="contact">
        <div className="contact__grid">
          <div className="contact__intro">
            <BrandLabel>{c.eyebrow}</BrandLabel>
            <Lines lines={c.lines} className="h2" />
            <p className="contact__sub" data-reveal="">
              {c.sub}
            </p>

            <dl className="contact__facts">
              <div data-reveal="">
                <dt>{c.phoneLabel}</dt>
                <dd>
                  <a href={`tel:${c.phoneHref}`} dir="ltr">
                    {c.phone}
                  </a>
                </dd>
              </div>
              <div data-reveal="">
                <dt>{c.emergency}</dt>
                <dd>{c.emergencyNote}</dd>
              </div>
              <div data-reveal="">
                <dt>{c.visit}</dt>
                <dd>
                  {c.address}
                  <a href="#" className="tlink">
                    {c.directions}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <MessageForm />
        </div>
      </section>

      <footer className="foot">
        {/* The guide's contact strip, on its slanted panel */}
        <div className="foot__strip">
          <a href={`https://${f.site}`} dir="ltr">
            {f.site}
          </a>
          <a href={`tel:${c.phoneHref}`} dir="ltr">
            {f.phone}
          </a>
        </div>

        <div className="foot__in">
          <div className="foot__cols">
            <div className="foot__brand">
              <LogoMark height={56} />
              <p>{t.name}</p>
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

          <div className="foot__bar">
            <span>{f.rights}</span>
            <button type="button" onClick={() => scrollTo(0)} className="tlink">
              {t.common.backTop}
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
