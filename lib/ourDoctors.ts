import type { Locale } from "./content";
import { DOCTOR_IMAGES } from "./testImages";

import { DEPARTMENTS } from "./doctors";

/**
 * The doctors page. The names and departments are the hospital's own, from the
 * booking form's directory (lib/doctors.ts), so the two always agree.
 * PLACEHOLDER: the photos are stock portraits standing in until the hospital
 * sends each doctor's own; they are not these doctors.
 */
export const GROUPS = ["heart", "surgery", "women", "medicine"] as const;
export type Group = (typeof GROUPS)[number];

type Loc = { name: string; role: string };
export type Doctor = Loc & { id: string; group: Group; photo: string };

/** Each doctor by department (its English name in lib/doctors.ts) and place in that department's English and Arabic lists. */
const LIST: { id: string; group: Group; dept: string; en: number; ar: number }[] = [
  { id: "najjar", group: "heart", dept: "Cardiac Imaging", en: 1, ar: 0 },
  { id: "bazzi", group: "women", dept: "Obstetrics and Gynecology", en: 1, ar: 0 },
  { id: "moslim", group: "surgery", dept: "General Surgery", en: 1, ar: 2 },
  { id: "chahin", group: "surgery", dept: "Orthopedic Surgery", en: 0, ar: 4 },
  { id: "ibrahim", group: "women", dept: "Pediatrics", en: 4, ar: 3 },
  { id: "wazni", group: "medicine", dept: "Neurology", en: 1, ar: 1 },
  { id: "berro", group: "medicine", dept: "Gastrointestinal Diseases", en: 2, ar: 3 },
  { id: "saad", group: "heart", dept: "Cardiology", en: 6, ar: 3 },
];

export const doctorsOf = (locale: Locale): Doctor[] =>
  LIST.map(({ id, group, dept, ...at }, i) => {
    const d = DEPARTMENTS.find((x) => x.en === dept)!;
    return { id, group, name: d.doctors[locale][at[locale]], role: d[locale], photo: DOCTOR_IMAGES[i] };
  });

const en = {
  title: "Our doctors",
  label: "Our doctors",
  lines: ["Meet the people", "behind your care."],
  lead: "Specialists in every department, ready to see you.",
  filter: "Specialty",
  all: "All",
  groups: { heart: "Heart", surgery: "Surgery", women: "Women & children", medicine: "Internal medicine" } as Record<Group, string>,
  book: "Book a visit",
};
export type DoctorsDict = typeof en;

const ar: DoctorsDict = {
  title: "أطباؤنا",
  label: "أطباؤنا",
  lines: ["تعرّفوا إلى من", "يعتنون بكم."],
  lead: "اختصاصيون في كل الأقسام، جاهزون لاستقبالكم.",
  filter: "الاختصاص",
  all: "الكل",
  groups: { heart: "القلب", surgery: "الجراحة", women: "المرأة والطفل", medicine: "الطب الداخلي" },
  book: "احجز زيارة",
};

export const doctorsDictionaries: Record<Locale, DoctorsDict> = { en, ar };
