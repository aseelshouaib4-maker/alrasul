import { notFound } from "next/navigation";
import { isLocale } from "@/lib/content";
import Home from "@/components/Home";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <Home locale={locale} />;
}
