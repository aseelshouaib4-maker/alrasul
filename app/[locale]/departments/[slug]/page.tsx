import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_DEPARTMENTS } from "@/lib/content";
import { DEPARTMENTS, departmentsDictionaries, isDepartment } from "@/lib/departments";
import DepartmentShell from "@/components/departments/DepartmentShell";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = () => DEPARTMENTS.map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!SHOW_DEPARTMENTS || !isLocale(locale)) return {};
  const it = departmentsDictionaries[locale].items.find((x) => x.slug === slug);
  return it ? { title: `${it.name} · ${dictionaries[locale].name}`, description: it.text } : {};
}

/** One department: its doctors and its services. */
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  if (!SHOW_DEPARTMENTS || !isLocale(locale) || !isDepartment(slug)) notFound();
  return <DepartmentShell key={slug} locale={locale} slug={slug} />;
}
