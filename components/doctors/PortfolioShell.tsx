"use client";

import { useMemo, useRef, useState } from "react";
import { gsap, useGSAP, MOTION_OK } from "@/lib/gsap";
import type { Locale } from "@/lib/content";
import { portfolioDictionaries, portfolioOf } from "@/lib/portfolio";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import { Curtain } from "../about/parts";
import { ArticleCards, Player, Reader } from "../media/sections";
import { pad } from "../media/parts";
import { Info } from "./Info";
import { Milestones } from "./Milestones";
import { Offers } from "./Offers";
import { Appointment } from "./Appointment";

const STRIPS = 5;

/** Articles have two designs: true, the Media page's photo cards; false, the earlier list beside a sheet of paper. */
const CARDS: boolean = true;

/**
 * How one section gives way to the next. Each coloured section has its ground
 * on a layer of its own, and that layer arrives in its own way once the section
 * is a quarter of the way up the screen (triggered, it does not follow the
 * scroll), and leaves again on the way back up:
 *   open    a block set in the page's margins opens to the edges
 *   strips  upright strips rise one after the other, from the side the page reads from
 *   side    the block draws across from the start side
 * The opening holds still while the first section after it rises over it.
 */
function Ground({ way }: { way: "open" | "strips" | "side" }) {
  return (
    <span className="pf__ground" data-way={way} aria-hidden>
      {way === "strips" && Array.from({ length: STRIPS }, (_, i) => <span key={i} />)}
    </span>
  );
}

function Body({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null);
  const { ready, locale, rtl, scrollTo } = useSite();
  const t = portfolioDictionaries[locale];
  const p = useMemo(() => portfolioOf(locale, slug)!, [locale, slug]);
  const [service, setService] = useState("");
  useReveals(root, ready);

  useGSAP(
    () => {
      if (!ready) return;
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".pf__ground", root.current).forEach((el) => {
          const scrollTrigger = { trigger: el.parentElement, start: "top 76%", toggleActions: "play none none reverse" };
          const way = el.dataset.way;
          if (way === "open") gsap.from(el, { clipPath: "inset(12% 9% 6% 9%)", autoAlpha: 0, duration: 1.3, ease: "expo.inOut", scrollTrigger });
          else if (way === "side") gsap.from(el, { scaleX: 0, transformOrigin: rtl ? "100% 50%" : "0% 50%", duration: 1.3, ease: "expo.inOut", scrollTrigger });
          else gsap.from(el.children, { scaleY: 0, transformOrigin: "50% 100%", duration: 1.1, ease: "expo.inOut", stagger: 0.09, scrollTrigger });
        });
      });
    },
    { scope: root, dependencies: [ready, rtl], revertOnUpdate: true },
  );

  const book = (e?: React.MouseEvent) => {
    e?.preventDefault();
    scrollTo("#appointment");
  };

  // The numbers follow the sections that are there: a doctor without achievements yet has five.
  const Articles = CARDS ? ArticleCards : Reader;
  let n = 1;
  const next = () => pad(++n);

  return (
    <>
      <main ref={root} className="ab md pf" id="top">
        <Info p={p} onBook={book} />
        <div className="pf__sheet">
          {p.achievements.length > 0 && <Milestones items={p.achievements} index={next()} />}
          <Player key={`p-${slug}`} only={p.episodes} head={{ index: next(), ...t.podcasts }} ground={<Ground way="open" />} />
          <Offers
            items={p.services}
            index={next()}
            ground={<Ground way="strips" />}
            onBook={(name) => {
              setService(name);
              book();
            }}
          />
          <Articles only={p.articles} head={{ index: next(), ...t.articles }} />
          <Appointment p={p} index={next()} service={service} setService={setService} ground={<Ground way="side" />} />
        </div>
      </main>
      <Footer />
    </>
  );
}

/** A doctor's own page (site map: Doctors › Portfolio). */
export default function PortfolioShell({ locale, slug }: { locale: Locale; slug: string }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header solid current="/departments" />
      <Body slug={slug} />
    </SiteProvider>
  );
}
