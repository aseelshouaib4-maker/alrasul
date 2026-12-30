import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_MEDIA } from "@/lib/content";
import { mediaDictionaries } from "@/lib/media";
import MediaShell from "@/components/media/MediaShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_MEDIA || !isLocale(locale)) return {};
  const m = mediaDictionaries[locale];
  return { title: `${m.title} · ${dictionaries[locale].name}`, description: m.hub.banner.about };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_MEDIA || !isLocale(locale)) notFound();
  return <MediaShell locale={locale} page="overview" />;
}
