import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale, SHOW_CONTACT } from "@/lib/content";
import { contactDictionaries } from "@/lib/contact";
import ContactShell from "@/components/contact/ContactShell";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!SHOW_CONTACT || !isLocale(locale)) return {};
  const c = contactDictionaries[locale];
  return { title: `${c.title} · ${dictionaries[locale].name}`, description: c.about };
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!SHOW_CONTACT || !isLocale(locale)) notFound();
  return <ContactShell locale={locale} />;
}
