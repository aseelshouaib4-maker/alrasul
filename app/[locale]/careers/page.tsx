import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_CAREERS } from "@/lib/content";
import { careersDictionaries } from "@/lib/careers";
import CareersShell from "@/components/careers/CareersShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_CAREERS || !isLocale(locale)) return {};
  const c = careersDictionaries[locale];
  return { title: `${c.title} · ${dictionaries[locale].name}`, description: c.banner.lead };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_CAREERS || !isLocale(locale)) notFound();
  return <CareersShell locale={locale} />;
}
