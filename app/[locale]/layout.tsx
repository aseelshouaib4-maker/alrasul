import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Noto_Kufi_Arabic } from "next/font/google";
import { dictionaries, isLocale } from "@/lib/content";
import "../globals.css";
import "../about.css";
import "../departments.css";
import "../media.css";
import "../achievements.css";
import "../contact.css";
import "../careers.css";
import "../portal.css";
import "../doctors.css";
import "../portfolio.css";

// Brand typeface: Frutiger LT Arabic (licensed, not in the repo yet).
// Until its web fonts are added to public/fonts (see globals.css), Noto Kufi
// Arabic stands in for both scripts. It is downloaded at build time and served
// from this site, so nothing is requested from Google at runtime.
const kufi = Noto_Kufi_Arabic({
  subsets: ["arabic", "latin"], // variable font: every weight from Light to Bold
  variable: "--font-kufi",
  display: "swap",
});

const PALETTE_SCRIPT = `try{var d=document.documentElement.dataset;if(localStorage.getItem("rah-palette")==="alt")d.palette="alt"}catch(e){}`;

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
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${kufi.variable} is-loading`} suppressHydrationWarning>
      <head>
        {/* The colour scheme chosen with the palette switch, applied before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: PALETTE_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
