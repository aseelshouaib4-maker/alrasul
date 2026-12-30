import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_ACHIEVEMENTS } from "@/lib/content";
import { achievementsDictionaries } from "@/lib/achievements";
import AchievementsShell from "@/components/achievements/AchievementsShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_ACHIEVEMENTS || !isLocale(locale)) return {};
  return { title: `${achievementsDictionaries[locale].pages.certificates} · ${dictionaries[locale].name}` };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_ACHIEVEMENTS || !isLocale(locale)) notFound();
  return <AchievementsShell locale={locale} page="certificates" />;
}
