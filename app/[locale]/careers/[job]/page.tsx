import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_CAREERS } from "@/lib/content";
import { careersDictionaries, vacancies } from "@/lib/careers";
import JobShell from "@/components/careers/JobShell";

type Props = { params: Promise<{ locale: string; job: string }> };

export const generateStaticParams = () => vacancies("en").map((x) => ({ job: x.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, job } = await params;
  if (!SHOW_CAREERS || !isLocale(locale)) return {};
  const x = vacancies(locale).find((v) => v.slug === job);
  return x ? { title: `${x.title} · ${careersDictionaries[locale].title} · ${dictionaries[locale].name}`, description: x.line } : {};
}

/** One open position. */
export default async function Page({ params }: Props) {
  const { locale, job } = await params;
  if (!SHOW_CAREERS || !isLocale(locale) || !vacancies(locale).some((x) => x.slug === job)) notFound();
  return <JobShell locale={locale} slug={job} />;
}
