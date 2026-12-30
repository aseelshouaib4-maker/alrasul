import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_DEPARTMENTS } from "@/lib/content";
import { departmentsDictionaries } from "@/lib/departments";
import DepartmentsShell from "@/components/departments/DepartmentsShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_DEPARTMENTS || !isLocale(locale)) return {};
  const d = departmentsDictionaries[locale];
  return { title: `${d.title} · ${dictionaries[locale].name}`, description: d.banner.about };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_DEPARTMENTS || !isLocale(locale)) notFound();
  return <DepartmentsShell locale={locale} />;
}
