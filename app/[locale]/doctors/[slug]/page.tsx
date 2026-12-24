import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_DOCTORS } from "@/lib/content";
import { portfolioOf, portfolioSlugs } from "@/lib/portfolio";
import PortfolioShell from "@/components/doctors/PortfolioShell";

type Props = { params: Promise<{ locale: string; slug: string }> };

export const generateStaticParams = () => portfolioSlugs().map((slug) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = SHOW_DOCTORS && isLocale(locale) && portfolioOf(locale, slug);
  return p ? { title: `${p.doctor.name} · ${dictionaries[locale].name}`, description: `${p.doctor.name}, ${p.doctor.roles.join(", ")}` } : {};
}

/** One doctor: Info, Achievements, Podcasts, Services, Articles, Book Appointment. */
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  if (!SHOW_DOCTORS || !isLocale(locale) || !portfolioOf(locale, slug)) notFound();
  return <PortfolioShell key={slug} locale={locale} slug={slug} />;
}
