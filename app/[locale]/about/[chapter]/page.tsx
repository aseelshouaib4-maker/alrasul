import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_ABOUT } from "@/lib/content";
import { aboutDictionaries, CHAPTERS, SUBPAGES, type ChapterSlug } from "@/lib/about";
import AboutShell from "@/components/about/AboutShell";

type Props = { params: Promise<{ locale: string; chapter: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBPAGES.map((chapter) => ({ chapter }));
}

const isChapter = (v: string): v is Exclude<ChapterSlug, ""> => (SUBPAGES as string[]).includes(v);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, chapter } = await params;
  if (!SHOW_ABOUT || !isLocale(locale) || !isChapter(chapter)) return {};
  const a = aboutDictionaries[locale];
  const c = a.chapters[CHAPTERS.indexOf(chapter)];
  return { title: `${c.title} · ${dictionaries[locale].name}`, description: c.blurb };
}

export default async function Page({ params }: Props) {
  const { locale, chapter } = await params;
  if (!SHOW_ABOUT || !isLocale(locale) || !isChapter(chapter)) notFound();
  return <AboutShell locale={locale} chapter={chapter} />;
}
