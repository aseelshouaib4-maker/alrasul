import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_DOCTORS } from "@/lib/content";
import { portfolioOf, portfolioSlugs } from "@/lib/portfolio";
import DoctorShell from "@/components/doctors/DoctorShell";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = () => portfolioSlugs().map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = SHOW_DOCTORS && isLocale(locale) && portfolioOf(locale, slug);
  return p ? { title: `${p.doctor.name} · ${dictionaries[locale].name}`, description: `${p.doctor.name}, ${p.doctor.roles.join(", ")}` } : {};
}

/** One doctor: about, services, achievements, articles, podcasts; booking is the button at the top. */
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  if (!SHOW_DOCTORS || !isLocale(locale) || !portfolioOf(locale, slug)) notFound();
  return <DoctorShell key={slug} locale={locale} slug={slug} />;
}
