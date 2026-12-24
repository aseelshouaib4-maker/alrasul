import type { Locale } from "./content";
import { DOCTOR_IMAGES } from "./testImages";

import { DEPARTMENTS } from "./doctors";

/**
 * The doctors with a photo. The names and departments are the hospital's own, from the
 * booking form's directory (lib/doctors.ts), so the two always agree.
 * PLACEHOLDER: the photos are stock portraits standing in until the hospital
 * sends each doctor's own; they are not these doctors.
 */
type Loc = { name: string; role: string };
export type Doctor = Loc & { id: string; photo: string };

/** Each doctor by department (its English name in lib/doctors.ts) and place in that department's English and Arabic lists. */
const LIST: { id: string; dept: string; en: number; ar: number }[] = [
  { id: "najjar", dept: "Cardiac Imaging", en: 1, ar: 0 },
  { id: "bazzi", dept: "Obstetrics and Gynecology", en: 1, ar: 0 },
  { id: "moslim", dept: "General Surgery", en: 1, ar: 2 },
  { id: "chahin", dept: "Orthopedic Surgery", en: 0, ar: 4 },
  { id: "ibrahim", dept: "Pediatrics", en: 4, ar: 3 },
  { id: "wazni", dept: "Neurology", en: 1, ar: 1 },
  { id: "berro", dept: "Gastrointestinal Diseases", en: 2, ar: 3 },
  { id: "saad", dept: "Cardiology", en: 6, ar: 3 },
];

export const doctorsOf = (locale: Locale): Doctor[] =>
  LIST.map(({ id, dept, ...at }, i) => {
    const d = DEPARTMENTS.find((x) => x.en === dept)!;
    return { id, name: d.doctors[locale][at[locale]], role: d[locale], photo: DOCTOR_IMAGES[i] };
  });
