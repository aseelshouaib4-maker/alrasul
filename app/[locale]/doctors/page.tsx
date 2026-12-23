import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_DOCTORS } from "@/lib/content";
import { doctorsDictionaries } from "@/lib/ourDoctors";
import DoctorsShell from "@/components/doctors/DoctorsShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_DOCTORS || !isLocale(locale)) return {};
  const d = doctorsDictionaries[locale];
  return { title: `${d.title} · ${dictionaries[locale].name}`, description: d.lead };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_DOCTORS || !isLocale(locale)) notFound();
  return <DoctorsShell locale={locale} />;
}
