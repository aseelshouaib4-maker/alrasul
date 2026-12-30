import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_MEDIA } from "@/lib/content";
import { MEDIA_PAGES, mediaDictionaries, type MediaPage } from "@/lib/media";
import MediaShell from "@/components/media/MediaShell";

type Props = { params: Promise<{ locale: string; section: string }> };

const isPage = (v: string): v is MediaPage => (MEDIA_PAGES as readonly string[]).includes(v);

export function generateStaticParams() {
  return MEDIA_PAGES.map((section) => ({ section }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, section } = await params;
  if (!SHOW_MEDIA || !isLocale(locale) || !isPage(section)) return {};
  const m = mediaDictionaries[locale];
  return { title: `${m.tabs[section].label} · ${m.title} · ${dictionaries[locale].name}`, description: m[section].banner.about };
}

/** One Media listing page: News, Scientific articles, Videos or Podcasts. */
export default async function Page({ params }: Props) {
  const { locale, section } = await params;
  if (!SHOW_MEDIA || !isLocale(locale) || !isPage(section)) notFound();
  return <MediaShell locale={locale} page={section} />;
}
