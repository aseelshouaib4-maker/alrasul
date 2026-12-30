import { notFound, redirect } from "next/navigation";
import { isLocale, SHOW_ACHIEVEMENTS } from "@/lib/content";
import { PAGE_PATHS } from "@/lib/achievements";

/** Achievements are on two pages now: older links land on Success stories. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!SHOW_ACHIEVEMENTS || !isLocale(locale)) notFound();
  redirect(`/${locale}${PAGE_PATHS.stories}`);
}
