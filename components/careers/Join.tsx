"use client";

import { careersDictionaries } from "@/lib/careers";
import { CAREERS_TEAM } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { Photo } from "../ui";
import { SecHead } from "../about/parts";

/** 02 · Work with us: four short facts beside the team's photo, on a white mount with a thin green frame behind. */
export function Join() {
  const { locale } = useSite();
  const t = careersDictionaries[locale].why;
  return (
    <section className="jn" id="why">
      <div>
        <SecHead index="02" label={t.label} lines={t.lines} />
        <p className="jn__lead" data-reveal="">
          {t.lead}
        </p>
        <dl className="jn__list">
          {t.items.map((x) => (
            <div key={x.title} data-reveal="">
              <dt>{x.title}</dt>
              <dd>{x.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="jn__ph" aria-hidden>
        <span className="jn__frame" data-wipe="" />
        <div data-reveal="end">
          <div className="jn__in" data-parallax="">
            <Photo src={CAREERS_TEAM} sizes="(max-width: 899px) 100vw, 40vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
