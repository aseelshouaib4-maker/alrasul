import type { Locale } from "./content";
import { departmentsDictionaries } from "./departments";
import { directory, plain } from "./directory";

/** Every word typed begins a word of the text (Arabic words also without their "and" and their article). */
const wordsOf = (s: string) =>
  plain(s)
    .split(/[^\p{L}\p{N}]+/u)
    .flatMap((w) => (w.startsWith("و") && w.length > 3 ? [w, w.slice(1)] : [w]))
    .flatMap((w) => (w.startsWith("ال") && w.length > 3 ? [w, w.slice(2)] : [w]));
export const matches = (text: string, q: string) => {
  const words = wordsOf(text);
  return plain(q)
    .trim()
    .split(/\s+/)
    .every((t) => words.some((w) => w.startsWith(t) || (t.startsWith("ال") && t.length > 3 && w.startsWith(t.slice(2)))));
};
/** A doctor's name without the title. */
export const bare = (name: string) => name.replace(/^(Dr\.|د\.) /, "");

/** Everyday words for what the hospital lists under another name. Arabic ones without their article. */
const EVERYDAY: Record<string, string[]> = {
  heart: ["cardiology", "cardiac"],
  eye: ["ophthalmology"],
  kidney: ["nephrology", "dialysis"],
  child: ["pediatric"],
  children: ["pediatric"],
  kids: ["pediatric"],
  baby: ["neonatal", "obstetrics", "pediatric"],
  pregnancy: ["obstetrics"],
  maternity: ["obstetrics"],
  bone: ["orthopedic"],
  brain: ["neurology", "neurosurgery"],
  nerve: ["neurology"],
  lung: ["pulmonary"],
  stomach: ["gastrointestinal"],
  diabetes: ["endocrinology"],
  cancer: ["oncology"],
  ent: ["ear nose"],
  xray: ["x ray"],
  scan: ["imaging"],
  عين: ["عيون"],
  نظر: ["عيون"],
  قلبية: ["قلب"],
  كلية: ["كلى"],
  كلاوي: ["كلى"],
  كلوي: ["كلى"],
  طفل: ["أطفال"],
  أولاد: ["أطفال"],
  رضيع: ["حديثي الولادة", "أطفال"],
  مولود: ["حديثي الولادة"],
  حمل: ["توليد", "الولادة"],
  حامل: ["توليد", "الولادة"],
  ولادة: ["توليد"],
  نسائية: ["نسائي"],
  عظام: ["عظم"],
  ركبة: ["عظم", "مفاصل"],
  روماتيزم: ["مفاصل"],
  دماغ: ["أعصاب"],
  عصبية: ["أعصاب"],
  رئتين: ["رئة"],
  صدر: ["رئة"],
  ربو: ["رئة"],
  معدة: ["هضمي"],
  قولون: ["هضمي"],
  هضمية: ["هضمي"],
  غدة: ["غدد"],
  سرطان: ["أورام"],
  جلدية: ["جلد"],
  بشرة: ["جلد"],
  نفسية: ["نفسي"],
  بروستات: ["مسالك"],
  مختبر: ["تحاليل", "مخبرية"],
  سكانر: ["تصوير"],
  أشعة: ["تصوير"],
};
const ALSO = new Map(Object.entries(EVERYDAY).map(([word, means]) => [plain(word), means]));

const untitled = (typed: string) => typed.trim().replace(/^(dr\.?|doctor|د\.?|دكتورة?)\s+/i, "");
/** Whether a specialty, department or service is what was typed, in its own or in everyday words. */
export function about(text: string, typed: string) {
  const q = untitled(typed);
  const word = plain(q).replace(/^ال(?=..)/, "");
  return [q, ...(ALSO.get(word) ?? ALSO.get(word.replace(/s$/, "")) ?? [])].some((w) => matches(text, w));
}

export type Hit = { label: string; note: string; href: string };
export type Hits = { doctors: Hit[]; departments: Hit[]; services: Hit[] };

/**
 * The bar's search: doctors by name, then by specialty, the departments, and
 * their services. Names are also found in the site's other language. Services
 * have no page of their own yet, so they open their department's list of them.
 */
export function searchSite(locale: Locale, typed: string): Hits {
  const q = untitled(typed);
  if (!q) return { doctors: [], departments: [], services: [] };
  const comma = locale === "ar" ? "، " : ", ";
  const other = departmentsDictionaries[locale === "ar" ? "en" : "ar"].items;

  const named = directory(locale).map((d) => ({ d, byName: matches(`${bare(d.name)} ${d.slug}`, q) }));
  const doctors = [...named.filter((x) => x.byName), ...named.filter((x) => !x.byName && about(x.d.roles.join(" "), q))].map(({ d }) => ({
    label: d.name,
    note: d.roles.join(comma),
    href: `/doctors/${d.slug}`,
  }));

  const departments: Hit[] = [];
  const services: Hit[] = [];
  departmentsDictionaries[locale].items.forEach((dep) => {
    const twin = other.find((o) => o.slug === dep.slug);
    if (about(`${dep.name} ${twin?.name ?? ""}`, q)) departments.push({ label: dep.name, note: dep.text, href: `/departments/${dep.slug}` });
    dep.services.forEach((s, i) => {
      if (about(`${s.name} ${twin?.services[i]?.name ?? ""}`, q)) services.push({ label: s.name, note: dep.name, href: `/departments/${dep.slug}#services` });
    });
  });
  return { doctors, departments, services };
}
