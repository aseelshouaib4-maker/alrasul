"use client";

import { useState } from "react";
import { ABOUT_IMAGES } from "@/lib/testImages";
import { BrandLabel, Photo } from "../ui";
import { SecHead, useAbout } from "./parts";

/**
 * The two cards as a pair: smaller, level, close together in the middle of the
 * page, and the statement fades in over the photo. `false` brings back the
 * previous design: two large cards, one hung lower, that turn over.
 */
const PAIR: boolean = true;

/**
 * 02 · Mission & vision opens on its numbered header, then the two cards, the second hung lower. The front is a photo
 * with the card's name; it turns over to the statement, set large on the
 * brand's information card (white). It turns on hover, on
 * keyboard focus, or on a tap (touch screens have no hover). Both faces stay
 * in the page, so screen readers read the statement whichever side shows.
 */
function Cards() {
  const a = useAbout();
  const m = a.mission;
  const [turned, setTurned] = useState(-1);

  return (
    <section className={PAIR ? "fc fc--pair sec" : "fc sec"} id="mission">
      <SecHead index="02" label={a.chapters[1].title} lines={m.title} lead={m.lead} />
      <ul className="fc__row">
        {m.statements.map((s, i) => (
          <li className="fc__item" key={s.eyebrow} data-reveal="">
            <article
              className="fc__card"
              tabIndex={0}
              aria-labelledby={`fc-title-${i}`}
              data-turned={turned === i || undefined}
              onClick={() => setTurned((t) => (t === i ? -1 : i))}
              onPointerLeave={(e) => PAIR && e.pointerType === "mouse" && setTurned(-1)}
            >
              <div className="fc__inner">
                <div className="fc__face fc__front">
                  <Photo src={ABOUT_IMAGES.mission[i]} sizes="(max-width: 900px) 92vw, 44vw" />
                  <span className="fc__veil" aria-hidden />
                  <div className="fc__cap">
                    <h2 className="fc__title" id={`fc-title-${i}`}>
                      {s.eyebrow}
                    </h2>
                    <span className="fc__hint" aria-hidden>
                      <span className="fc__hint-hover">{a.common.hover}</span>
                      <span className="fc__hint-tap">{a.common.tap}</span>
                    </span>
                  </div>
                </div>
                <div className="fc__face fc__back">
                  <div aria-hidden>
                    <BrandLabel reveal={false}>{s.eyebrow}</BrandLabel>
                  </div>
                  <p className="fc__text">{s.text}</p>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The values: five columns, each opening on the brand's green bar. */
function Values() {
  const v = useAbout().mission.values;
  return (
    <section className="vals sec" data-lean-area="">
      <span className="gfx__dots vals__dots" data-depth="1.2" aria-hidden>
        <span data-lean="1.2" />
      </span>
      <SecHead label={v.eyebrow} lines={v.lines} />
      <ol className="vals__list">
        {v.items.map((it) => (
          <li className="vals__item" key={it.name} data-reveal="">
            <h3 className="vals__name">{it.name}</h3>
            <p className="vals__text">{it.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** "Our values" was taken off the page (2026-12-26). `true` brings it back. */
const SHOW_VALUES: boolean = false;

/** 02 · Mission & vision: the two statements. */
export default function Mission() {
  return (
    <>
      <Cards />
      {SHOW_VALUES && <Values />}
    </>
  );
}
