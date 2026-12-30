"use client";

import { useRef, useState } from "react";
import type { Locale } from "@/lib/content";
import { podcastAt, type PodcastSeries } from "@/lib/media";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { BrandLabel, Cta } from "../ui";
import { Curtain, SecHead, Title } from "../about/parts";
import { COUNT, EpisodeList, Player, SeriesCover, type Listed } from "./hub/Podcasts";
import { Meta, useEntrance } from "./hub/shared";
import { useMedia, useMediaHref } from "./parts";
import { PODCASTS } from "./archives/Podcasts";
import "./hub/hub.css";
import "./archives/archives.css";

const W = {
  en: { play: "Play the newest", episodes: "Episodes", all: "Newest first.", more: "More from this series." },
  ar: { play: "شغّل الأحدث", episodes: "الحلقات", all: "الأحدث أولًا.", more: "المزيد من هذه السلسلة." },
};

function Body({ s, ep }: { s: PodcastSeries; ep: PodcastSeries["items"][number] | null }) {
  const root = useRef<HTMLElement>(null);
  const top = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const m = useMedia();
  const w = W[locale];
  const href = useMediaHref();
  const [at, setAt] = useState(ep ? -1 : 0);
  const items: Listed[] = s.items.filter((e) => e !== ep).map((e) => ({ ...e, s }));
  const base = `${href("podcasts")}/${s.slug}`;
  useReveals(root, ready);
  useEntrance(
    top,
    (tl, q) => {
      tl.from(q(".mp__back"), { scaleY: 0, duration: 1.3, ease: "expo.inOut" }, 0.2)
        .from(q(".mp__photo"), { clipPath: "inset(0% 0% 0% 100%)", duration: 1.3, ease: "expo.inOut" }, 0.3)
        .from(q(".mp__name"), { y: 70, autoAlpha: 0 }, 1.1)
        .from(q(".po__in > *:not(.bl, h1)"), { y: 24, autoAlpha: 0, stagger: 0.09 }, 0.7);
    },
    "top bottom",
  );

  return (
    <>
      <main ref={root} className="ab md" id="top">
        <div className="mh">
          <section className="sec po" ref={top}>
            <div className="po__in">
              <BrandLabel index="01">{ep ? `${s.name} | ${m.podcasts.ep} ${ep.n}` : PODCASTS[locale].series}</BrandLabel>
              <Title as="h1" lines={[ep ? ep.title : s.name]} />
              <Meta items={ep ? [ep.guest, ep.date, `${ep.minutes} ${m.common.min}`] : [COUNT[locale](s.count)]} />
              <p className="po__text">{ep?.text ?? s.text}</p>
              {ep ? (
                <Player ep={ep} live />
              ) : (
                <>
                  <Cta href={`${base}-${s.items[0].n}`} reveal="none">
                    {w.play}
                  </Cta>
                  <p className="po__apps">
                    <b>{m.podcasts.show.listen}</b>
                    {m.podcasts.show.apps.map((a) => (
                      <span key={a}>{a}</span>
                    ))}
                  </p>
                </>
              )}
            </div>
            <SeriesCover s={s} href={ep ? base : undefined} sizes="(max-width: 899px) 100vw, 40vw" as="h2" />
          </section>
          <section className="sec ps__list" id="episodes">
            <SecHead index="02" label={w.episodes} lines={[ep ? w.more : w.all]} />
            <EpisodeList items={items} at={at} onToggle={(i) => setAt(i === at ? -1 : i)} named={false} />
          </section>
        </div>
        <LetsConnect index="03" />
      </main>
      <Footer />
    </>
  );
}

/** One podcast series ("heart") or one of its episodes ("heart-8"). */
export default function PodcastShell({ locale, slug }: { locale: Locale; slug: string }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header solid current="/media" />
      <Found slug={slug} />
    </SiteProvider>
  );
}
function Found({ slug }: { slug: string }) {
  const found = podcastAt(useMedia().podcasts, slug);
  return found && <Body {...found} />;
}
