import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_MEDIA } from "@/lib/content";
import { mediaDictionaries } from "@/lib/media";
import MediaShell from "@/components/media/MediaShell";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_MEDIA || !isLocale(locale)) return {};
  const m = mediaDictionaries[locale];
  return { title: `${m.title} · ${dictionaries[locale].name}`, description: m.hub.banner.lead };
}

export default async function Page({ params, searchParams }: Props) {
  const { locale } = await params;
  const q = await searchParams;
  if (!SHOW_MEDIA || !isLocale(locale)) notFound();
  return <MediaShell locale={locale} page="overview" looks={{ research: q.research === "journal" ? "journal" : "stack", reads: q.reads === "pairs" ? "pairs" : "list" }} />;
}
