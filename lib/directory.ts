import type { Locale } from "./content";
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
 * While developing, a made-up number stands in so the tag can be judged; it is
 * never built into the live site, where it would be a false claim about a real doctor.
 */
const YEARS: Record<string, number> = {};
const sample = (name: string) => 6 + ([...name].reduce((n, c) => n + c.codePointAt(0)!, 0) % 25);
const yearsOf = (name: string): number | undefined => YEARS[name] ?? (process.env.NODE_ENV === "development" ? sample(name) : undefined);

/** `photo` is there only for a doctor who has one; the others show a plain outline, never someone else's face. */
export type Doctor = { id: string; name: string; roles: string[]; photo?: string; years?: number };

const cache: Partial<Record<Locale, Doctor[]>> = {};

/** Every listed doctor, those with a photo first. A doctor listed under two specialties is one entry with both. */
export function directory(locale: Locale): Doctor[] {
  if (cache[locale]) return cache[locale];
  const photos = new Map(doctorsOf(locale).map((d) => [d.name, d.photo]));
  const by = new Map<string, Doctor>();
  DEPARTMENTS.forEach((s, i) =>
    s.doctors[locale].forEach((name, k) => {
      const d = by.get(name);
      if (!d) by.set(name, { id: `${i}-${k}`, name, roles: [s[locale]], photo: photos.get(name), years: yearsOf(name) });
      else if (!d.roles.includes(s[locale])) d.roles.push(s[locale]);
    }),
  );
  return (cache[locale] = [...by.values()].sort((a, b) => Number(!!b.photo) - Number(!!a.photo)));
}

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
