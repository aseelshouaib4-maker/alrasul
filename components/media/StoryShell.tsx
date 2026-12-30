"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import type { DETAIL_KINDS } from "@/lib/media";
import { ARTICLE_PHOTOS, LEAFLET_IMAGES, MEDIA_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain } from "../about/parts";
import { Download, PAGES } from "./Download";
import { useDetailHref, useMedia } from "./parts";
import { Story, type StoryCard } from "./Story";

type Kind = (typeof DETAIL_KINDS)[number];

/** A news story, a leaflet or an article, from Media's own copy. */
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
  }[kind];
  const i = all.findIndex((x) => x.slug === slug);
  const it = all[i];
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
          lead={it.lead}
          sections={d.body[kind].sections}
          quote={d.body[kind].quote}
          side={leaflet && <Download l={leaflet} />}
          more={{ label: d.related[kind], title: d.relatedLines[kind].join(" "), cards }}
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
      <Header current="/media" />
      <Body kind={kind} slug={slug} />
    </SiteProvider>
  );
}
