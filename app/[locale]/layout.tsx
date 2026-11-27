import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { dictionaries, isLocale } from "@/lib/content";
import "@flaticon/flaticon-uicons/css/bold/rounded.css";
import "../globals.css";

// Typeface: Frutiger LT Arabic only (brand rule), for Arabic and English.
// It is declared with @font-face in globals.css and loaded from /public/fonts.

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ locale: "en" }, { locale: "ar" }];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = dictionaries[locale];
  return { title: t.name, description: t.hero.text };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className="is-loading">
      <body>{children}</body>
    </html>
  );
}
