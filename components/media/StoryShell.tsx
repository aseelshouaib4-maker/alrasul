"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import type { DETAIL_KINDS } from "@/lib/media";
import { ARTICLE_PHOTOS, LEAFLET_IMAGES, MEDIA_IMAGES, TEST_CLIPS, VIDEO_STILLS } from "@/lib/testImages";
import { LONG_PAGES } from "@/lib/longPages";
import { VIDEO_PAGES } from "@/lib/videoPages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain } from "../about/parts";
import { Download, PAGES } from "./Download";
import { useDetailHref, useMedia } from "./parts";
import { Story, type StoryCard } from "./Story";

type Kind = (typeof DETAIL_KINDS)[number] | "videos";

/** A news story, a leaflet, an article or a video, from Media's own copy. */
function Body({ kind, slug }: { kind: Kind; slug: string }) {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const m = useMedia();
  const d = m.detail;
  const detail = useDetailHref();
  useReveals(root, ready);

  const all = {
    news: m.news.items.map((x) => ({ slug: x.slug, label: m.news.cats[x.cat], title: x.title, lead: x.text, img: MEDIA_IMAGES.news[x.slug], meta: [x.date], card: [m.news.cats[x.cat], x.date] })),
    leaflets: m.leaflets.items.map((x) => ({ slug: x.slug, label: x.topic, title: x.title, lead: x.text, img: LEAFLET_IMAGES[x.slug], meta: [x.by, x.date, m.common.minRead(x.minutes)], card: [x.topic, PAGES[locale](x.pages)] })),
    articles: m.articles.items.map((x) => ({ slug: x.slug, label: x.kind, title: x.title, lead: x.abstract, img: ARTICLE_PHOTOS[x.slug], meta: [x.by, x.date, m.common.minRead(x.minutes)], card: [m.articles.fields[x.field], x.date] })),
    videos: m.videos.items.map((x) => ({ slug: x.slug, label: m.videos.series[x.series].name, title: x.title, lead: x.text, img: VIDEO_STILLS[x.slug], meta: [x.date, <bdi key="l">{x.length}</bdi>], card: [m.videos.series[x.series].name, <bdi key="l">{x.length}</bdi>] })),
  }[kind];
  const i = all.findIndex((x) => x.slug === slug);
  const it = all[i];
  const w = VIDEO_PAGES[locale];
  const long = LONG_PAGES[`${kind}/${slug}`]?.[locale];
  const video = kind === "videos" ? m.videos.items[i] : undefined;
  const cards: StoryCard[] = [1, 2, 3].map((k) => all[(i + k) % all.length]).filter((x) => x.slug !== slug).map((x) => ({ href: detail(kind, x.slug), img: x.img, meta: x.card, title: x.title }));
  const leaflet = kind === "leaflets" ? m.leaflets.items.find((x) => x.slug === slug) : undefined;

  return (
    <>
      <main ref={root} className="ab md" id="top">
        <Story
          label={it.label}
          title={it.title}
          meta={it.meta}
          photo={it.img}
          film={video && { src: TEST_CLIPS[slug].src, play: `${m.videos.play}: ${video.title}`, watch: m.videos.watch, length: video.length }}
          lead={it.lead}
          sections={long ?? (kind === "videos" ? w.body[video!.series] : d.body[kind].sections)}
          quote={kind === "videos" || (long && kind === "leaflets") ? undefined : d.body[kind].quote}
          side={
            leaflet ? (
              <Download l={leaflet} />
            ) : (
              video?.youtube && (
                <a className="st__yt" href={video.youtube} target="_blank" rel="noreferrer">
                  {w.youtube}
                </a>
              )
            )
          }
          more={kind === "videos" ? { ...w.more, cards } : { label: d.related[kind], title: d.relatedLines[kind].join(" "), cards }}
        />
        <LetsConnect index="03" />
      </main>
      <Footer />
    </>
  );
}

export default function StoryShell({ locale, kind, slug }: { locale: Locale; kind: Kind; slug: string }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/media" solid={kind === "videos"} />
      <Body kind={kind} slug={slug} />
    </SiteProvider>
  );
}
