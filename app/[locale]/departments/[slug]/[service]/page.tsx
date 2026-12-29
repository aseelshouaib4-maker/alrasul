import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_DEPARTMENTS } from "@/lib/content";
import { serviceOf, SERVICES } from "@/lib/servicePage";
import ServiceShell from "@/components/service/ServiceShell";

type Props = { params: Promise<{ locale: string; slug: string; service: string }> };

export const generateStaticParams = () => SERVICES.map(({ dept, service }) => ({ slug: dept, service }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug, service } = await params;
  const s = SHOW_DEPARTMENTS && isLocale(locale) && serviceOf(locale, slug, service);
  return s ? { title: `${s.name} · ${dictionaries[locale as "en"].name}`, description: s.more?.text ?? s.line } : {};
}

/** One service of a department. */
export default async function Page({ params }: Props) {
  const { locale, slug, service } = await params;
  if (!SHOW_DEPARTMENTS || !isLocale(locale) || !serviceOf(locale, slug, service)) notFound();
  return <ServiceShell key={service} locale={locale} dept={slug} service={service} />;
}
