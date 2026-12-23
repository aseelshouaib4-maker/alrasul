import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_PORTAL } from "@/lib/content";
import { portalDictionaries } from "@/lib/portal";
import PortalShell from "@/components/portal/PortalShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_PORTAL || !isLocale(locale)) return {};
  const p = portalDictionaries[locale];
  return { title: `${p.title} · ${dictionaries[locale].name}`, description: p.lead };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_PORTAL || !isLocale(locale)) notFound();
  return <PortalShell locale={locale} />;
}
