import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_MEDIA, type Locale } from "@/lib/content";
import { DETAIL_KINDS, mediaDictionaries, podcastAt, seriesOf, type DetailKind as AnyKind } from "@/lib/media";
import Details from "@/components/media/Details";
import StoryShell from "@/components/media/StoryShell";
import PodcastShell from "@/components/media/PodcastShell";

type Props = { params: Promise<{ locale: string; section: string; slug: string }> };

/** The kinds that open the shared inside page (components/media/Story.tsx). */
const STORY: string[] = ["news", "leaflets", "articles"];

type DetailKind = Exclude<AnyKind, "blogs">;

const findVideo = (locale: Locale, slug: string) => mediaDictionaries[locale].videos.items.find((it) => it.slug === slug);

const isKind = (v: string): v is DetailKind => (DETAIL_KINDS as readonly string[]).includes(v);

export function generateStaticParams() {
  const m = mediaDictionaries.en;
  return [
    ...DETAIL_KINDS.flatMap((section) => m[section].items.map((it) => ({ section: section as string, slug: it.slug }))),
    ...m.videos.items.map((it) => ({ section: "videos", slug: it.slug })),
    ...seriesOf(m.podcasts).flatMap((s) => [s.slug, ...s.items.map((ep) => `${s.slug}-${ep.n}`)].map((slug) => ({ section: "podcasts", slug }))),
  ];
}

const find = (locale: Locale, kind: DetailKind, slug: string) => mediaDictionaries[locale][kind].items.find((it) => it.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, section, slug } = await params;
  if (!SHOW_MEDIA || !isLocale(locale)) return {};
  if (section === "podcasts") {
    const f = podcastAt(mediaDictionaries[locale].podcasts, slug);
    return f ? { title: `${f.ep?.title ?? f.s.name} · ${dictionaries[locale].name}`, description: f.ep?.text ?? f.s.text } : {};
  }
  if (section === "videos") {
    const v = findVideo(locale, slug);
    return v ? { title: `${v.title} · ${dictionaries[locale].name}`, description: v.text } : {};
  }
  if (!isKind(section)) return {};
  const it = find(locale, section, slug);
  if (!it) return {};
  return { title: `${it.title} · ${dictionaries[locale].name}`, description: "text" in it ? it.text : it.abstract };
}

/** One news story, scientific article, leaflet, video, podcast series or episode. */
export default async function Page({ params }: Props) {
  const { locale, section, slug } = await params;
  if (SHOW_MEDIA && isLocale(locale) && section === "podcasts" && podcastAt(mediaDictionaries[locale].podcasts, slug)) return <PodcastShell locale={locale} slug={slug} />;
  if (SHOW_MEDIA && isLocale(locale) && section === "videos" && findVideo(locale, slug)) return <StoryShell locale={locale} kind="videos" slug={slug} />;
  if (!SHOW_MEDIA || !isLocale(locale) || !isKind(section) || !find(locale, section, slug)) notFound();
  if (STORY.includes(section)) return <StoryShell locale={locale} kind={section} slug={slug} />;
  return <Details locale={locale} kind={section} slug={slug} />;
}
