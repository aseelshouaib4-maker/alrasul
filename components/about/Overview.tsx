"use client";

import { ABOUT_IMAGES } from "@/lib/testImages";
import { BrandLabel, Photo } from "../ui";
import { Title, useAbout, WallCard } from "./parts";

const IMG = ABOUT_IMAGES.overview;

/**
 * 01 · Who we are opens on the hospital in brief: a few lines set large. Each
 * line is uncovered by the brand's turquoise block as it crosses (data-sweep);
 * the section's numbered label waits beside it.
 */
function Brief() {
  const a = useAbout();
  const b = a.overview.brief;
  return (
    <section className="ov-brief sec" id="who">
      <BrandLabel index="01" className="ov-brief__label">
        {a.chapters[0].title}
      </BrandLabel>
      <p className="ov-brief__text" data-sweep="">
        {b.text}
      </p>
    </section>
  );
}

/** Who we are: the text sits on a white panel in front of the photographs; the address card floats on the smaller one. */
function Story() {
  const a = useAbout();
  const s = a.overview.story;
  return (
    <section className="ov-story sec" data-lean-area="">
      <div className="ov-story__grid">
        <div className="ov-story__panel">
          <BrandLabel>{s.eyebrow}</BrandLabel>
          <Title lines={s.lines} className="h2" />
          {s.text.map((p) => (
            <p className="ov-story__text" key={p} data-reveal="">
              {p}
            </p>
          ))}
        </div>

        <div className="ov-story__big">
          <span className="gfx__frame ov-story__frame" data-depth="0.5" aria-hidden>
            <span data-lean="0.7" />
          </span>
          <div className="ov-story__photo" data-wipe="" data-parallax="">
            <Photo src={IMG.story} sizes="(max-width: 900px) 100vw, 58vw" />
          </div>
        </div>

        <div className="ov-story__small" data-depth="0.9">
          <div className="ov-story__photo ov-story__photo--small" data-parallax="">
            <Photo src={IMG.storySmall} sizes="(max-width: 900px) 70vw, 26vw" />
          </div>
          <WallCard title={s.cardTitle} text={s.cardText} depth={0.35} className="ov-story__card" />
        </div>

        <span className="gfx__dots ov-story__dots" data-depth="1.4" aria-hidden>
          <span data-lean="1.2" />
        </span>
      </div>
    </section>
  );
}

/** The director's word: the portrait, and the quote on a panel set in front of it, with the brand's green side strip. */
function Message() {
  const a = useAbout();
  const m = a.overview.message;
  return (
    <section className="ov-msg sec" data-lean-area="">
      <figure className="ov-msg__grid">
        <div className="ov-msg__portrait" data-depth="0.25">
          <div className="ov-msg__photo" data-wipe="" data-parallax="">
            <Photo src={IMG.director} alt={m.alt} sizes="(max-width: 900px) 80vw, 34vw" />
          </div>
        </div>
        <div className="ov-msg__panel" data-depth="0.6">
          <BrandLabel>{m.eyebrow}</BrandLabel>
          <blockquote className="ov-msg__quote">
            <p data-ink="">{m.quote}</p>
          </blockquote>
          <figcaption className="ov-msg__by" data-reveal="">
            <span className="ov-msg__name">{m.name}</span>
            <span className="ov-msg__role">{m.role}</span>
          </figcaption>
        </div>
        <span className="gfx__dots ov-msg__dots" data-depth="1.3" aria-hidden>
          <span data-lean="1.2" />
        </span>
      </figure>
    </section>
  );
}

/** The director's word was taken off the page (2026-12-26). `true` brings it back. */
const SHOW_MESSAGE: boolean = false;

/** 01 · Who we are: the hospital in brief, and its story. */
export default function Overview() {
  return (
    <>
      <Brief />
      <Story />
      {SHOW_MESSAGE && <Message />}
    </>
  );
}
