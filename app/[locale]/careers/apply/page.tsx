import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_CAREERS } from "@/lib/content";
import { careersDictionaries } from "@/lib/careers";
import ApplyShell from "@/components/careers/ApplyShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_CAREERS || !isLocale(locale)) return {};
  return { title: `${careersDictionaries[locale].form.label} · ${dictionaries[locale].name}` };
}

/** The application with no position chosen yet. */
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_CAREERS || !isLocale(locale)) notFound();
  return <ApplyShell locale={locale} />;
}
