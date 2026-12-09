"use client";

import { Fragment, useRef } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import { aboutDictionaries, chapterHref } from "@/lib/about";
import { CHAPTER_IMAGES } from "@/lib/testImages";
import { useSite } from "../SiteContext";
import { BrandLabel, Photo } from "../ui";

export const pad = (n: number) => String(n).padStart(2, "0");

/** The About copy in the page's language. */
export function useAbout() {
  const { locale } = useSite();
  return aboutDictionaries[locale];
}

/**
 * The page opens behind a white curtain while the brand bar draws itself, then
 * the curtain lifts and the opening plays. It is short (about a second) and
 * keeps text from showing before its entrance is set. Reduced motion: no curtain.
 */
export function Curtain() {
  const { setReady } = useSite();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(el, { display: "none" });
        setReady(true);
        return;
      }
      gsap
        .timeline({ delay: 0.05 })
        .from(".cur__bar", { scaleY: 0, duration: 0.6, ease: "power2.inOut" })
        .to(".cur__bar", { autoAlpha: 0, duration: 0.2 }, 0.6)
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.85, ease: "expo.inOut", onStart: () => setReady(true) }, 0.55)
        .set(el, { display: "none" });
    },
    { scope: root },
  );

  return (
    <div className="cur" ref={root} aria-hidden>
      <span className="cur__bar" />
    </div>
  );
}

/** A title set in explicit lines; SplitText re-measures them, so they still wrap on small screens. */
export function Title({
  lines,
  as: Tag = "h2",
  className,
  effect = "split",
}: {
  lines: string[];
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  /** split: words rise out of their line; blur: words come into focus */
  effect?: "split" | "blur";
}) {
  const data = effect === "blur" ? { "data-blur": "" } : { "data-split": "" };
  return (
    <Tag className={className} {...data}>
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {l}
        </Fragment>
      ))}
    </Tag>
  );
}

/** The brand's closing line: a short bar drawn out under a title (P-03). */
export function CloseLine({ tone = "turquoise", delay }: { tone?: "turquoise" | "red" | "green"; delay?: number }) {
  return <span className={`cl cl--${tone}`} data-close={delay ?? ""} aria-hidden />;
}

/** A section header: brand label, title, closing line. */
export function SecHead({
  index,
  label,
  lines,
  tone = "navy",
  className,
  children,
}: {
  index?: string;
  label: string;
  lines: string[];
  tone?: "navy" | "red";
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className={`ab-head ${className ?? ""}`}>
      <div>
        <BrandLabel index={index} tone={tone}>
          {label}
        </BrandLabel>
        <Title lines={lines} className="h2" />
      </div>
      {children}
    </header>
  );
}

/**
 * A chapter's banner: its photograph across the width of the screen under the
 * bar, the brand's dark veil over it, and the title centred on it. As the curtain lifts
 * the photo settles and the title's words come into focus one by one; the lead
 * and the way back (breadcrumb) follow. Scrolling on, the photo drifts slower
 * than the page. The veil is deepest behind the title, so it reads at full contrast.
 */
export function Banner({ index, lines, lead, tone = "turquoise" }: { index: number; lines: string[]; lead: string; tone?: "turquoise" | "red" }) {
  const { locale, ready } = useSite();
  const a = useAbout();
  const root = useRef<HTMLElement>(null);
  const current = a.chapters[index].title;

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ delay: 0.1 })
          .from(".bn__img", { scale: 1.16, duration: 2.6, ease: "expo.out" })
          .from(".bn__w", { autoAlpha: 0, filter: "blur(14px)", yPercent: 30, duration: 1.3, ease: "expo.out", stagger: 0.07 }, 0.25)
          .from(".bn__crumbs, .bn__lead", { autoAlpha: 0, y: 18, duration: 1.1, ease: "expo.out", stagger: 0.12 }, 0.55)
          .from(".bn__cl", { scaleX: 0, duration: 1, ease: "expo.out" }, 0.75);

        const st = { trigger: root.current, start: "top top", end: "bottom top", scrub: true };
        gsap.to(".bn__img", { yPercent: 12, ease: "none", scrollTrigger: st });
        gsap.to(".bn__in", { yPercent: -16, ease: "none", scrollTrigger: st });
      });
    },
    { scope: root, dependencies: [ready] },
  );

  return (
    <section className={`bn bn--${tone}`} ref={root}>
      <div className="bn__media" aria-hidden>
        <div className="bn__img">
          <Photo src={CHAPTER_IMAGES[index]} sizes="100vw" priority />
        </div>
      </div>
      <div className="bn__veil" aria-hidden />
      <div className="bn__in">
        <nav className="bn__crumbs" aria-label={a.common.breadcrumb}>
          <ol>
            <li>
              <a href={`/${locale}`}>{a.common.home}</a>
            </li>
            <li>{index === 0 ? <span aria-current="page">{a.common.about}</span> : <a href={chapterHref(locale, "")}>{a.common.about}</a>}</li>
            {index > 0 && (
              <li>
                <span aria-current="page">{current}</span>
              </li>
            )}
          </ol>
        </nav>
        <div className="bn__grid">
          <h1 className="bn__title">
            {lines.map((line, i) => (
              <span className="bn__line" key={i}>
                {line.split(" ").map((w, k) => (
                  <Fragment key={k}>
                    {k > 0 && " "}
                    <span className="bn__w">{w}</span>
                  </Fragment>
                ))}
              </span>
            ))}
          </h1>
          <div className="bn__side">
            <span className={`cl cl--${tone} bn__cl`} aria-hidden />
            <p className="bn__lead">{lead}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The brand's information card (a white card), set in front of a photo. */
export function WallCard({ title, text, depth = 0.5, className }: { title: string; text?: string; depth?: number; className?: string }) {
  return (
    <div className={`wcard ${className ?? ""}`} data-depth={depth}>
      <p className="wcard__title">{title}</p>
      {text && <p className="wcard__text">{text}</p>}
    </div>
  );
}
