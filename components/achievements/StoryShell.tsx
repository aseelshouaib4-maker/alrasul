"use client";

import { useRef } from "react";
import type { Locale } from "@/lib/content";
import { achievementsDictionaries, PAGE_PATHS, stories, storyText } from "@/lib/achievements";
import { ACHIEVEMENT_IMAGES } from "@/lib/testImages";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import Header from "../Header";
import Footer from "../Footer";
import LetsConnect from "../LetsConnect";
import { Curtain } from "../about/parts";
import { Story } from "../media/Story";

function Body({ slug }: { slug: string }) {
  const root = useRef<HTMLElement>(null);
  const { ready, locale } = useSite();
  const a = achievementsDictionaries[locale];
  const list = stories(locale);
  const at = list.findIndex((x) => x.slug === slug);
  const it = list[at];
  const text = storyText(locale, slug);
  useReveals(root, ready);
  return (
    <>
      <main ref={root} className="ab md" id="top">
        <Story
          label={a.cats[it.cat]}
          title={it.title}
          meta={[it.year, a.story.sample]}
          photo={ACHIEVEMENT_IMAGES.items[slug].replace("w=1600", "w=2400")}
          lead={text.lead}
          sections={text.parts}
          more={{
            label: a.pages.stories,
            title: a.story.more,
            cards: [1, 2, 3].map((n) => list[(at + n) % list.length]).map((x) => ({
              href: `/${locale}${PAGE_PATHS.stories}/${x.slug}`,
              img: ACHIEVEMENT_IMAGES.items[x.slug],
              meta: [a.cats[x.cat], x.year],
              title: x.title,
            })),
          }}
        />
        <LetsConnect index="03" />
      </main>
      <Footer />
    </>
  );
}

/** One success story, on the same inside page as a news story. */
export default function StoryShell({ locale, slug }: { locale: Locale; slug: string }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/achievements" />
      <Body slug={slug} />
    </SiteProvider>
  );
}
