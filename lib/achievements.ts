import type { Locale } from "./content";
import { aboutDictionaries } from "./about";
import { DEPARTMENTS } from "./doctors";
import type { DepartmentSlug } from "./departments";

/**
 * The Achievements page (site map: Achievements). Every achievement below is
 * PLACEHOLDER content, to be replaced with RAH's own documented ones: the
 * brand guide (v1.3, pages 20 and 58) publishes no achievement or figure
 * without a source. Each is credited to a team, never to one person (page 60).
 * The statistics count them from this list, so they can never disagree with it.
 */
export const CATEGORIES = ["cert", "award", "first", "research"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Achievement = { slug: string; cat: Category; year: number; title: string; team: string };

const LIST: { slug: string; cat: Category; year: number; en: [title: string, team: string]; ar: [title: string, team: string] }[] = [
  { slug: "patient-safety", cat: "cert", year: 2026, en: ["Patient safety accreditation", "Quality team"], ar: ["اعتماد سلامة المرضى", "فريق الجودة"] },
  { slug: "valve", cat: "first", year: 2026, en: ["First minimally invasive valve procedure", "Heart Center"], ar: ["أول إجراء صمام بأقل تدخل جراحي", "مركز القلب"] },
  { slug: "infection-control", cat: "cert", year: 2026, en: ["Infection control certificate", "Infection prevention team"], ar: ["شهادة مكافحة العدوى", "فريق الوقاية من العدوى"] },
  { slug: "nursing", cat: "award", year: 2025, en: ["Nursing excellence award", "Nursing department"], ar: ["جائزة التميز التمريضي", "قسم التمريض"] },
  { slug: "laboratory", cat: "cert", year: 2025, en: ["Laboratory quality certificate", "Laboratory"], ar: ["شهادة جودة المختبر", "المختبر"] },
  { slug: "triage", cat: "research", year: 2025, en: ["Emergency triage study", "Emergency department"], ar: ["دراسة الفرز في الطوارئ", "قسم الطوارئ"] },
  { slug: "renewal", cat: "cert", year: 2024, en: ["Hospital accreditation renewal", "The whole hospital"], ar: ["تجديد اعتماد المستشفى", "المستشفى كله"] },
  { slug: "green", cat: "award", year: 2024, en: ["Green hospital initiative", "Facilities team"], ar: ["مبادرة المستشفى الأخضر", "فريق المرافق"] },
  { slug: "heart-attack", cat: "research", year: 2024, en: ["Faster heart-attack care study", "Heart Center"], ar: ["دراسة تسريع علاج النوبة القلبية", "مركز القلب"] },
  { slug: "hybrid-theatre", cat: "first", year: 2023, en: ["First hybrid operating theatre", "Surgery department"], ar: ["أول غرفة عمليات هجينة", "قسم الجراحة"] },
  { slug: "newborn", cat: "award", year: 2023, en: ["Newborn care award", "Neonatal unit"], ar: ["جائزة رعاية حديثي الولادة", "وحدة حديثي الولادة"] },
  { slug: "low-dose", cat: "research", year: 2023, en: ["Lower-dose CT study", "Radiology department"], ar: ["دراسة التصوير المقطعي بجرعة أقل", "قسم الأشعة"] },
  { slug: "keyhole", cat: "first", year: 2022, en: ["First keyhole heart surgery", "Heart Center"], ar: ["أول جراحة قلب بالمنظار", "مركز القلب"] },
  { slug: "experience", cat: "award", year: 2022, en: ["Patient experience award", "Patient services"], ar: ["جائزة تجربة المريض", "خدمات المرضى"] },
  { slug: "home-care", cat: "first", year: 2021, en: ["First home-care team", "Nursing department"], ar: ["أول فريق رعاية منزلية", "قسم التمريض"] },
  { slug: "pharmacy", cat: "cert", year: 2021, en: ["Medication safety certificate", "Pharmacy"], ar: ["شهادة سلامة الأدوية", "الصيدلية"] },
];

/**
 * Recognitions and certifications, each tied to the services it covers (a
 * department's page entry) and the specialties behind it (by their English
 * name in lib/doctors.ts). Specialties, not names: no real doctor is tied to a
 * placeholder certificate. Heart care has no department page here: it leads to the
 * homepage's Heart Center. And no number of doctors: the hospital's English and
 * Arabic directories list different ones, so the figure would not agree.
 */
export const SERVICE_NODES = [
  { slug: "cardiology", page: null, icon: "heart-pulse", en: "Heart care", ar: "رعاية القلب" },
  { slug: "surgery", page: "operations", icon: "scalpel", en: "Surgery", ar: "الجراحة" },
  { slug: "intensive-care", page: "intensive-care", icon: "activity", en: "Intensive care", ar: "العناية المركزة" },
  { slug: "emergency", page: "emergency", icon: "siren", en: "Emergency", ar: "الطوارئ" },
  { slug: "laboratory", page: "laboratory", icon: "flask", en: "Laboratory", ar: "المختبر" },
  { slug: "wards", page: "hospitalization", icon: "bed", en: "Inpatient wards", ar: "أقسام الإقامة" },
] as const satisfies readonly { slug: string; page: DepartmentSlug | null; icon: string; en: string; ar: string }[];

const SPECIALTIES = [
  { key: "Cardiology", icon: "stethoscope" },
  { key: "Cardiac Surgery", icon: "heart-pulse" },
  { key: "General Surgery", icon: "scalpel" },
  { key: "Pediatrics", icon: "baby" },
  { key: "Infectious Diseases", icon: "microscope" },
  { key: "Hematology & Oncology", icon: "droplet" },
] as const;

type ServiceNode = (typeof SERVICE_NODES)[number]["slug"];
type Specialty = (typeof SPECIALTIES)[number]["key"];

export const RECOGNITIONS: { slug: string; cert: number; services: ServiceNode[]; doctors: Specialty[] }[] = [
  { slug: "patient-safety", cert: 1, services: ["surgery", "wards"], doctors: ["General Surgery", "Pediatrics"] },
  { slug: "valve", cert: 2, services: ["cardiology", "intensive-care"], doctors: ["Cardiology", "Cardiac Surgery"] },
  { slug: "infection-control", cert: 5, services: ["surgery", "intensive-care", "laboratory"], doctors: ["General Surgery", "Infectious Diseases"] },
  { slug: "nursing", cert: 3, services: ["intensive-care", "emergency", "wards"], doctors: ["Cardiology", "Pediatrics"] },
  { slug: "laboratory", cert: 6, services: ["laboratory"], doctors: ["Infectious Diseases", "Hematology & Oncology"] },
  { slug: "triage", cert: 4, services: ["emergency"], doctors: ["Cardiology", "General Surgery"] },
];

export const achievements = (l: Locale): Achievement[] => LIST.map((a) => ({ slug: a.slug, cat: a.cat, year: a.year, title: a[l][0], team: a[l][1] }));

export const specialties = (l: Locale) => SPECIALTIES.map(({ key, icon }) => ({ key, icon, name: DEPARTMENTS.find((x) => x.en === key)![l] }));

/** The hospital's own figures on the statistics board. PLACEHOLDER like the About page's, and read from there so the two always agree. */
export function boardFigures(l: Locale) {
  const { glance, year, people } = aboutDictionaries[l].numbers;
  return {
    satisfaction: glance.items[5].value,
    doctors: glance.items[1].value,
    nurses: people.items[1].value,
    /** the last full year the volumes are for */
    year: { of: 2025, items: year.items },
  };
}

const en = {
  title: "Achievements",
  banner: { title: ["Earned", "together."], lead: "Every one belongs to a team." },
  cats: { all: "All", cert: "Certificates", award: "Awards", first: "Medical firsts", research: "Research" },
  all: { label: "All achievements", lines: ["Every step", "forward."], filter: "Category", strip: "Achievements, newest first", prev: "Previous", next: "Next" },
  stats: {
    label: "Statistics",
    lines: ["Our work,", "in numbers."],
    all: "Achievements",
    fresh: "New in",
    happy: "Patient satisfaction",
    last: "Last full year",
    team: "Doctors and nurses",
    doctors: "Doctors",
    nurses: "Nurses",
    go: "Show",
  },
  rec: {
    label: "Recognitions & certifications",
    lines: ["Who is", "behind each."],
    services: "Services",
    doctors: "Doctors",
    enlarge: "Enlarge certificate",
    certificate: "Certificate",
    close: "Close",
  },
};

const ar: typeof en = {
  title: "الإنجازات",
  banner: { title: ["إنجازات", "نصنعها معًا."], lead: "كل إنجاز ثمرة عمل فريق." },
  cats: { all: "الكل", cert: "شهادات", award: "جوائز", first: "إنجازات طبية أولى", research: "أبحاث" },
  all: { label: "جميع الإنجازات", lines: ["خطوة", "بعد خطوة."], filter: "الفئة", strip: "الإنجازات من الأحدث إلى الأقدم", prev: "السابق", next: "التالي" },
  stats: {
    label: "إحصاءات",
    lines: ["عملنا", "بالأرقام."],
    all: "الإنجازات",
    fresh: "إنجازات عام",
    happy: "رضا المرضى",
    last: "آخر سنة كاملة",
    team: "الأطباء والممرضون",
    doctors: "الأطباء",
    nurses: "الممرضون",
    go: "عرض",
  },
  rec: {
    label: "التقديرات والشهادات",
    lines: ["من يقف", "خلف كل شهادة."],
    services: "الخدمات",
    doctors: "الأطباء",
    enlarge: "تكبير الشهادة",
    certificate: "شهادة",
    close: "إغلاق",
  },
};

export const achievementsDictionaries: Record<Locale, typeof en> = { en, ar };
