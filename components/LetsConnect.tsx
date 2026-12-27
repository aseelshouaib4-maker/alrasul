"use client";

import { connectDictionaries } from "@/lib/connect";
import { PORTAL_URL } from "@/lib/content";
import { useSite } from "./SiteContext";
import { BrandLabel, Cta, Lines, Photo } from "./ui";

/**
 * The last section of every inner page, before the footer: a low band across the
 * screen. Its photo stays still while the page scrolls, so the band passes over
 * it like a window. The homepage hero's overlay colour lies over the photo; the
 * words are centred, with the portal as the button and Contact as the text link.
 */
export default function LetsConnect({
  index,
  contact,
}: {
  /** the section's number, one after the page's last */
  index?: string;
  /** where "Contact us" leads; the Contact page unless given */
  contact?: string;
}) {
  const { locale, href } = useSite();
  const c = connectDictionaries[locale];

  return (
    <section className="lc">
      <div className="lc__still" aria-hidden>
        <div className="lc__pin">
          <Photo src="/images/rah/hero-emergency.jpg" sizes="100vw" />
        </div>
        <span className="lc__veil" />
      </div>
      <BrandLabel index={index}>{c.label}</BrandLabel>
      <Lines lines={[c.title]} className="h2" />
      <p className="lc__text" data-reveal="">
        {c.text}
      </p>
      <div className="lc__acts">
        <Cta href={href(PORTAL_URL)}>{c.portal}</Cta>
        <a href={contact ?? `/${locale}/contact`} className="tlink">
          {c.contact}
        </a>
      </div>
    </section>
  );
}
