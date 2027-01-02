"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK, PHONE } from "@/lib/gsap";
import { HERO_IMAGES } from "@/lib/testImages";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines, Photo } from "./ui";
import { Icon } from "./icons";
import Footer from "./Footer";

function MessageForm() {
  const { t } = useSite();
  const f = t.contact.form;
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="cform cform--done" role="status">
        <Icon name="check" size={23} />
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

/**
 * Contact: half picture, half form. The hospital fills one half of the screen,
 * edge to edge, and carries the ways to reach it; the other half is the form.
 * The footer (components/Footer.tsx) follows.
 */
export default function Contact() {
  const { t, rtl } = useSite();
  const c = t.contact;
  const root = useRef<HTMLElement>(null);

  // Phones: the ways to reach us come in one by one over the photo, then the form's lines draw themselves.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${MOTION_OK} and ${PHONE}`, () => {
        const q = gsap.utils.selector(root);
        const start = rtl ? 1 : -1;
        const replay = "play none none reverse";
        gsap.from(q(".contact__facts > div"), {
          x: 48 * start,
          autoAlpha: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.14,
          scrollTrigger: { trigger: q(".contact__facts")[0], start: "top 82%", toggleActions: replay, refreshPriority: -1 },
        });
        q<HTMLElement>(".cform__field").forEach((field) =>
          gsap.from(field, {
            clipPath: rtl ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)",
            clearProps: "clipPath",
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: field, start: "top 90%", refreshPriority: -1 },
          }),
        );
      });
    },
    { scope: root, dependencies: [rtl], revertOnUpdate: true },
  );

  return (
    <>
      <section className="contact" id="contact" ref={root}>
        <div className="contact__media" data-wipe="" data-parallax="">
          <Photo src={HERO_IMAGES[0]} alt="" sizes="(max-width: 900px) 100vw, 50vw" />
          <span className="contact__veil" aria-hidden />
          <dl className="contact__facts">
            <div>
              <dt>{c.phoneLabel}</dt>
              <dd>
                <a href={`tel:${c.phoneHref}`} dir="ltr" className="contact__phone">
                  {c.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt>{c.emergency}</dt>
              <dd>{c.emergencyNote}</dd>
            </div>
            <div>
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

        <div className="contact__main">
          <BrandLabel index="07">{c.eyebrow}</BrandLabel>
          <Lines lines={c.lines} className="h2" />
          <p className="contact__sub" data-reveal="">
            {c.sub}
          </p>
          <MessageForm />
        </div>
      </section>

      <Footer />
    </>
  );
}
