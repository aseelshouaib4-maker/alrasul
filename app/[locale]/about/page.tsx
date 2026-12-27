import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_ABOUT } from "@/lib/content";
import { aboutUs } from "@/lib/aboutUs";
import AboutUs from "@/components/about-us/AboutUs";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_ABOUT || !isLocale(locale)) return {};
  const a = aboutUs[locale];
  return { title: `${a.crumb} · ${dictionaries[locale].name}`, description: a.banner.lead };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_ABOUT || !isLocale(locale)) notFound();
  return <AboutUs locale={locale} />;
}
