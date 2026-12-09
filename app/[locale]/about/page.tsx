import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_ABOUT } from "@/lib/content";
import { aboutDictionaries } from "@/lib/about";
import AboutShell from "@/components/about/AboutShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_ABOUT || !isLocale(locale)) return {};
  const a = aboutDictionaries[locale];
  return { title: `${a.common.about} · ${dictionaries[locale].name}`, description: a.overview.lead };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_ABOUT || !isLocale(locale)) notFound();
  return <AboutShell locale={locale} chapter="" />;
}
