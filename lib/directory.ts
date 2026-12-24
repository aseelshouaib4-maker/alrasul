import { SHOW_SAMPLES, type Locale } from "./content";
import type { DepartmentSlug } from "./departments";
import { DEPARTMENTS } from "./doctors";
import { doctorsOf } from "./ourDoctors";

/**
 * The hospital's public doctor directory (lib/doctors.ts), one entry per
 * doctor, for Find a doctor and for each department's team. The directory has
 * its own list of specialties; SPECIALTIES says which of them each department's
 * page shows, in that order. Every doctor sees patients at the outpatient clinics.
 *
 * The directory lists no one for Emergency, Neonatal or Intensive care, the
 * transplant centre, the Laboratory or Physiotherapy: those show their services.
 */
const SPECIALTIES: Partial<Record<DepartmentSlug, string[]>> = {
  outpatient: DEPARTMENTS.map((s) => s.en),
  pediatrics: [
    "Pediatrics",
    "Pediatric Cardiology",
    "Pediatric Neurology",
    "Pediatric Gastroenterology",
    "Pediatric Endocrinology",
    "Pediatric Hematology & Oncology",
    "Pediatric General Surgery",
  ],
  obstetrics: ["Obstetrics and Gynecology"],
  operations: ["General Surgery", "Orthopedic Surgery", "Cardiac Surgery", "Neurosurgery", "Vascular Surgery", "Urology", "Orthognathic Surgery"],
  imaging: ["Cardiac Imaging"],
  diagnostics: ["Gastrointestinal Diseases", "Neurology", "Pulmonary Diseases", "Urology"],
  dialysis: ["Nephrology"],
  hospitalization: ["Cardiology", "Pulmonary Diseases", "Gastrointestinal Diseases", "Endocrinology", "Infectious Diseases", "Hematology & Oncology", "Rheumatology"],
};

/**
 * Years of experience, by the doctor's name as it is listed in either language
 * ("Dr. Norma Bazzi": 18). The hospital's directory does not give them, so
 * this is empty until it sends them, and a doctor without one shows no tag.
 * With SHOW_SAMPLES (lib/content.ts) a made-up number stands in so the tag can be
 * judged; the live site leaves it out, as it would be a false claim about a real doctor.
 */
const YEARS: Record<string, number> = {};
const sample = (slug: string) => 6 + ([...slug].reduce((n, c) => n + c.codePointAt(0)!, 0) % 25);
const yearsOf = (name: string): number | undefined => YEARS[name] ?? (SHOW_SAMPLES ? sample(slugOf(name)) : undefined);

/**
 * A doctor's address (/doctors/norma-bazzi) is the English name, in both
 * languages, so the two directories, kept apart by the hospital, meet on one
 * page. Here is which Arabic name is whose. The last lines are doctors only the
 * Arabic directory lists: their spelling here is for the address alone and is
 * not shown.
 */
const ARABIC: Record<string, string> = {
  "حسن سلام": "hasan-salam",
  "موسى شعيب": "moussa-shoaib",
  "عصام حمادة": "issam-hamade",
  "محمد خليفة": "mohammad-khalife",
  "بسام حيصون": "bassam-haisoun",
  "هشام الموسوي": "hisham-al-moussawi",
  "حسين بيضون": "hsen-beydoun",
  "محمد منصور": "mohammad-mansour",
  "علي المقداد": "ali-al-mokdad",
  "جعفر وزني": "jaafar-wazni",
  "محمد باقر دبوق": "mohammad-baqer-dboub",
  "زينب عيسى": "zainab-issa",
  "غسان قدوح": "ghassan-kdouh",
  "نورما بزي": "norma-bazzi",
  "فايزة غنوي": "faiza-ghanawi",
  "ثائرة عليق": "thaira-olleik",
  "حوراء الأعرج": "hawraa-al-aaraj",
  "صباح اسماعيل": "sabah-ismail",
  "علي رعد": "ali-raad",
  "يوسف حكيم": "youssef-hakim",
  "رنا زعرور": "rana-zaarour",
  "وليد شاهين": "walid-chahin",
  "محمود ضعون": "mahmoud-daoun",
  "فراس الحاج": "firas-al-hajj",
  "هيثم الرفاعي": "haytham-al-rifai",
  "هشام الحسن": "hisham-al-hasan",
  "علي الخنسا": "ali-al-khansa",
  "محمد علي نورالدين": "mohammad-ali-noureddine",
  "علي مكي": "ali-makki",
  "خالد عبيد": "khaled-obeid",
  "علي الحركة": "ali-al-harake",
  "نادين مسلم": "nadine-moslim",
  "حسن شريم": "hasan-shreim",
  "حسين حيدر احمد": "hsen-haidar-ahmad",
  "علي هزيمة": "ali-hazimeh",
  "طالب جمّال": "taleb-jammal",
  "كوثر علامي الدين": "kawthar-allamieddine",
  "مصطفى عجور": "moustafa-ajjour",
  "ندى ابراهيم": "nada-ibrahim",
  "ريم الحاج": "rim-al-hajj",
  "قاسم العرب": "kassem-al-arab",
  "حيدر زلزلي": "haidar-zalzali",
  "محمود عساف": "mahmoud-assaf",
  "مسلم قانصو": "moslim-kanso",
  "رولا حسين": "rola-hsen",
  "زينة برو": "zeina-berro",
  "فاتن حجازي": "faten-hijazi",
  "دانيال عباس": "danial-abbass",
  "محمد بيرم": "mohammad-bayram",
  "احمد عودة": "ahmad-awde",
  "حسان منصور": "hassan-mansour",
  "علي رباح": "ali-rabah",
  "فؤاد الحسيني": "fouad-al-husseini",
  "يحيى جسّار": "yehya-jassar",
  "فراس العلي": "firas-al-ali",
  "حسن حسين": "hassan-hussein",
  "محمد اسماعيل": "mohammad-ismail",
  "مالك حمادة": "malek-hamade",
  "عباس سليمان": "abbass-sleiman",
  "عماد مرجي": "imad-marji",
  "سامي سعد": "sami-saad",
  "داني يوسف": "dani-youssef",
  "ناصر عودة": "nasser-awde",
  "مصطفى عليق": "moustafa-olleik",
  "كلوديت نجار": "claudette-najjar",
  "إحسان عباس": "ihsan-abbass",
  "علي الموسوي": "ali-al-moussawi",
  "انجلا ياسين": "angela-yassine",
  "بسام الصايغ": "bassam-al-sayegh",
  "معين فوعاني": "mouin-fouani",
  "احمد شحرور": "ahmad-chahrour",
  "وجيه سعد": "wajih-saad",
  "نوال حلّال": "nawal-hallal",
  "محمد حمود": "mohammad-hammoud",
  "ندى سبيتي": "nada-sbeity",
  "حسين كرنيب": "hsen-karnib",
  "علي بشير": "ali-bachir",
  "حسن رحّال": "hasan-rahhal",
  "عباس فاضل": "abbass-fadel",
  "زهير كريدلي": "zouheir-kreidly",
  "علي ياسين": "ali-yassine",
  "ماهر لمع": "maher-lamaa",
  "حسن فرحات": "hasan-farhat",
  "رعد رعد": "raad-raad",
  "حسن قنبر": "hasan-kanbar",
  "علي فوزي": "ali-fawzi",
  // only in Arabic
  "حوراء حلباوي": "hawraa-halbawi",
  "نهى ناصر": "nouha-nasser",
  "علي الحكيم": "ali-al-hakim",
  "علي الحاج": "ali-al-hajj",
  "محمد شومان": "mohammad-choman",
  "علي سريج": "ali-srayj",
  "محمود يونس": "mahmoud-younes",
  "علي عيسى": "ali-issa",
  "عبير لطفي يوسف": "abir-lotfi-youssef",
  "زهراء جابر": "zahraa-jaber",
  "عناية سليم": "inaya-slim",
  "بلال ضامن": "bilal-damen",
  "نبيل الحركة": "nabil-al-harake",
  "محمد السيد": "mohammad-al-sayed",
  "محمد عواد": "mohammad-awad",
  "علي شعيتاني": "ali-chaitani",
  "هناء عواضة": "hanaa-awada",
  "عبد الله هزيمة": "abdallah-hazimeh",
  "حسن عكوش": "hasan-akkouch",
  "أكرم سعد": "akram-saad",
  "محمد صعب": "mohammad-saab",
  "ياسر فاعور": "yasser-faour",
  "محمد حمية": "mohammad-hamieh",
  "زهراء ناصر الدين": "zahraa-nassereddine",
  "زينب بزي": "zainab-bazzi",
  "حسين نحلة": "hsen-nahle",
  "آية عساف": "aya-assaf",
  "حسين أبو عباس": "hsen-abou-abbass",
  "سناء سعدالدين": "sanaa-saadeddine",
};
export function slugOf(name: string) {
  const bare = name.replace(/^(Dr\.|د\.) /, "");
  return ARABIC[bare] ?? bare.toLowerCase().replace(/[^a-z]+/g, "-");
}

/** `photo` is there only for a doctor who has one; the others show a plain outline, never someone else's face. */
export type Doctor = { id: string; slug: string; name: string; roles: string[]; photo?: string; years?: number };

const cache: Partial<Record<Locale, Doctor[]>> = {};

/** Every listed doctor, those with a photo first. A doctor listed under two specialties is one entry with both. */
export function directory(locale: Locale): Doctor[] {
  if (cache[locale]) return cache[locale];
  const photos = new Map(doctorsOf(locale).map((d) => [d.name, d.photo]));
  const by = new Map<string, Doctor>();
  DEPARTMENTS.forEach((s, i) =>
    s.doctors[locale].forEach((name, k) => {
      const d = by.get(name);
      if (!d) by.set(name, { id: `${i}-${k}`, slug: slugOf(name), name, roles: [s[locale]], photo: photos.get(name), years: yearsOf(name) });
      else if (!d.roles.includes(s[locale])) d.roles.push(s[locale]);
    }),
  );
  return (cache[locale] = [...by.values()].sort((a, b) => Number(!!b.photo) - Number(!!a.photo)));
}

/** Everyone listed in either language. */
export const DOCTOR_SLUGS = [...new Set([...directory("en"), ...directory("ar")].map((d) => d.slug))];

const rolesOf = (locale: Locale, slug: DepartmentSlug) => (SPECIALTIES[slug] ?? []).map((en) => DEPARTMENTS.find((s) => s.en === en)![locale]);

/** A department's doctors: those with a photo first, then specialty by specialty in the order above. */
export function teamOf(locale: Locale, slug: DepartmentSlug) {
  const order = rolesOf(locale, slug);
  const at = (d: Doctor) => Math.min(...d.roles.map((r) => order.indexOf(r)).filter((i) => i >= 0));
  return directory(locale)
    .filter((d) => d.roles.some((r) => order.includes(r)))
    .sort((a, b) => Number(!!b.photo) - Number(!!a.photo) || at(a) - at(b));
}

/** The specialties of a team, in that same order, for the choices above its cards. */
export function specialtiesOf(locale: Locale, slug: DepartmentSlug) {
  const team = teamOf(locale, slug);
  return rolesOf(locale, slug).filter((r) => team.some((d) => d.roles.includes(r)));
}

/** Letters as people type them: no capitals or accents, and one form of the Arabic letters often swapped. */
export const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u0655\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه");
