import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_MEDIA, type Locale } from "@/lib/content";
import { DETAIL_KINDS, mediaDictionaries, type DetailKind as AnyKind } from "@/lib/media";
import Details from "@/components/media/Details";

type Props = { params: Promise<{ locale: string; section: string; slug: string }> };

type DetailKind = Exclude<AnyKind, "blogs">;

const isKind = (v: string): v is DetailKind => (DETAIL_KINDS as readonly string[]).includes(v);

export function generateStaticParams() {
  const m = mediaDictionaries.en;
  return DETAIL_KINDS.flatMap((section) => m[section].items.map((it) => ({ section, slug: it.slug })));
}

const find = (locale: Locale, kind: DetailKind, slug: string) => mediaDictionaries[locale][kind].items.find((it) => it.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, section, slug } = await params;
  if (!SHOW_MEDIA || !isLocale(locale) || !isKind(section)) return {};
  const it = find(locale, section, slug);
  if (!it) return {};
  return { title: `${it.title} · ${dictionaries[locale].name}`, description: "text" in it ? it.text : it.abstract };
}

/** One news story, scientific article or leaflet. */
export default async function Page({ params }: Props) {
  const { locale, section, slug } = await params;
  if (!SHOW_MEDIA || !isLocale(locale) || !isKind(section) || !find(locale, section, slug)) notFound();
  return <Details locale={locale} kind={section} slug={slug} />;
}
