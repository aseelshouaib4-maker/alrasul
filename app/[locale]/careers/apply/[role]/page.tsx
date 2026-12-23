import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_CAREERS } from "@/lib/content";
import { careersDictionaries, vacancies } from "@/lib/careers";
import ApplyShell from "@/components/careers/ApplyShell";

type Props = { params: Promise<{ locale: string; role: string }> };

export const generateStaticParams = () => vacancies("en").map((x) => ({ role: x.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, role } = await params;
  if (!SHOW_CAREERS || !isLocale(locale)) return {};
  const job = vacancies(locale).find((x) => x.slug === role);
  return job ? { title: `${job.title} · ${careersDictionaries[locale].form.label} · ${dictionaries[locale].name}`, description: job.line } : {};
}

/** The application for one open position. */
export default async function Page({ params }: Props) {
  const { locale, role } = await params;
  if (!SHOW_CAREERS || !isLocale(locale) || !vacancies(locale).some((x) => x.slug === role)) notFound();
  return <ApplyShell key={role} locale={locale} slug={role} />;
}
