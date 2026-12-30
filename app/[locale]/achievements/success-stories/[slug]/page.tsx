import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_ACHIEVEMENTS } from "@/lib/content";
import { stories } from "@/lib/achievements";
import StoryShell from "@/components/achievements/StoryShell";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = () => stories("en").map((x) => ({ slug: x.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!SHOW_ACHIEVEMENTS || !isLocale(locale)) return {};
  const it = stories(locale).find((x) => x.slug === slug);
  return it ? { title: `${it.title} · ${dictionaries[locale].name}`, robots: { index: false } } : {};
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  if (!SHOW_ACHIEVEMENTS || !isLocale(locale) || !stories(locale).some((x) => x.slug === slug)) notFound();
  return <StoryShell locale={locale} slug={slug} />;
}
