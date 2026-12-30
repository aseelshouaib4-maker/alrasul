import { redirect } from "next/navigation";

/** The application form is gone (Bayan, 2026-12-30): a CV is uploaded on the Careers page itself. Old links land on the open positions. */
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  redirect(`/${locale === "ar" ? "ar" : "en"}/careers#vacancies`);
}
