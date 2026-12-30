"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import { MEDIA_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain, PageBanner } from "../about/parts";
import { useMedia, type MediaTab } from "./parts";
import { ArticlesArchive } from "./archives/Articles";
import { PodcastsArchive } from "./archives/Podcasts";
import { NewsArchive } from "./archives/News";
import { VideosArchive } from "./archives/Videos";
import Hub from "./hub/Hub";

/** The page: banner, the page's own sections, let's connect. */
function Body({ page }: { page: MediaTab }) {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const m = useMedia();
  useReveals(root, ready);
  const crumb = page === "overview" ? m.title : m.tabs[page].label;

  return (
    <>
      <main ref={root} className="ab md" id="top" data-page={page}>
        <PageBanner
          crumb={crumb}
          image={MEDIA_IMAGES.banner[page]}
          parent={page === "overview" ? undefined : { label: m.title, href: `/${locale}/media` }}
        />
        {page === "overview" && <Hub />}
        {page === "news" && <NewsArchive />}
        {page === "articles" && <ArticlesArchive />}
        {page === "videos" && <VideosArchive />}
        {page === "podcasts" && <PodcastsArchive />}
        <LetsConnect index={page === "overview" ? "07" : page === "podcasts" ? "03" : "02"} />
      </main>
      <Footer />
    </>
  );
}

/** The Media pages (site map: Media): the overview, and News, Scientific articles, Videos and Podcasts. */
export default function MediaShell({ locale, page }: { locale: Locale; page: MediaTab }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/media" />
      <Body page={page} />
    </SiteProvider>
  );
}
