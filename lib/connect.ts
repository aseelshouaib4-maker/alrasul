import type { Locale } from "./content";

/** The section that closes every inner page (Bayan's text, 2026-12-27). */
const en = {
  label: "Let's connect",
  title: "We're here to help.",
  text: "If you need any assistance, reach out to us. To follow up on your results, check them any time in the patient portal.",
  contact: "Contact us",
  portal: "Patient portal",
};

const ar: typeof en = {
  label: "لنبقَ على تواصل",
  title: "نحن هنا لمساعدتك.",
  text: "إن احتجت إلى أي مساعدة، تواصل معنا. ولمتابعة نتائجك، يمكنك الاطلاع عليها في أي وقت عبر بوابة المرضى.",
  contact: "تواصل معنا",
  portal: "بوابة المرضى",
};

export const connectDictionaries: Record<Locale, typeof en> = { en, ar };
