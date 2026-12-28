import type { Locale } from "./content";
import { DEPARTMENTS, departmentsDictionaries, type DepartmentSlug } from "./departments";
import { departmentPhotos, type Shot } from "./departmentPage";
import { specialtiesOf, teamOf } from "./directory";
import { DEPARTMENTS as SPECIALTIES } from "./doctors";

/**
 * How a service is booked:
 *   team    a test or a session: whoever is on duty does it, so no doctor is asked for
 *   doctor  a visit to a doctor, who can be chosen
 *   call    Emergency: by phone
 *   none    part of a stay (a ward, intensive care): nothing to book, so Contact us instead
 * Our reading, for the hospital to confirm.
 */
export type Booked = "team" | "doctor" | "call" | "none";
/** Per department, one entry per service, in the order of lib/departments.ts; `roles`: which of the directory's specialties do it, where that is not the whole department ([]: no doctors to show). */
type Rule = { by: Booked; roles?: string[] };
const EYES = ["Ophthalmology"];
const GI = ["Gastrointestinal Diseases"];
const RULES: Record<DepartmentSlug, Rule[]> = {
  emergency: [{ by: "call" }, { by: "call" }, { by: "call" }, { by: "call" }],
  outpatient: [{ by: "doctor" }, { by: "doctor", roles: EYES }, { by: "team", roles: EYES }, { by: "team", roles: EYES }],
  pediatrics: [{ by: "none" }, { by: "none" }, { by: "none", roles: [] }, { by: "team" }],
  obstetrics: [{ by: "doctor" }, { by: "none" }, { by: "none" }],
  neonatal: [{ by: "none" }, { by: "none" }],
  "intensive-care": [{ by: "none" }, { by: "none" }, { by: "none" }],
  operations: [{ by: "doctor" }, { by: "none" }],
  transplant: [{ by: "none" }, { by: "none" }, { by: "none" }, { by: "none" }],
  imaging: [{ by: "team" }, { by: "team" }, { by: "team" }, { by: "team" }],
  laboratory: [{ by: "team" }, { by: "none" }],
  diagnostics: [
    { by: "team", roles: GI },
    { by: "team", roles: GI },
    { by: "team", roles: ["Neurology"] },
    { by: "team", roles: ["Neurology"] },
    { by: "team", roles: ["Pulmonary Diseases"] },
    { by: "team", roles: ["Urology"] },
    { by: "team", roles: GI },
    { by: "team", roles: GI },
  ],
  dialysis: [{ by: "team" }, { by: "doctor" }],
  physiotherapy: [{ by: "none" }, { by: "team" }],
  hospitalization: [{ by: "none", roles: [] }, { by: "none", roles: [] }],
};

/** A service's address is its English name, in both languages: /departments/imaging/mri. */
const slugs = (dept: DepartmentSlug) =>
  departmentsDictionaries.en.items.find((d) => d.slug === dept)!.services.map((s) => s.name.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-"));
export const serviceHref = (locale: Locale, dept: DepartmentSlug, i: number) => `/${locale}/departments/${dept}/${slugs(dept)[i]}`;
export const SERVICES = DEPARTMENTS.flatMap((dept) => slugs(dept).map((service) => ({ dept, service })));

/** Everything a service's page needs, or nothing if there is no such service. */
export function serviceOf(locale: Locale, dept: string, slug: string) {
  const d = departmentsDictionaries[locale].items.find((x) => x.slug === dept);
  const i = d ? slugs(d.slug).indexOf(slug) : -1;
  if (!d || i < 0) return null;
  const { by, roles } = RULES[d.slug][i];
  const names = roles?.map((en) => SPECIALTIES.find((s) => s.en === en)![locale]);
  const team = teamOf(locale, d.slug).filter((x) => !names || x.roles.some((r) => names.includes(r)));
  const key = `${d.slug}/${slug}`;
  return { key, dept: d, name: d.services[i].name, line: d.services[i].text, by, team, roles: names ?? specialtiesOf(locale, d.slug), photo: departmentPhotos[d.slug].services[i], more: DETAILS[locale][key] as Details | undefined };
}

/** What the hospital still has to send per service. A part that is missing leaves its section out. */
export type Details = {
  text?: string;
  /** before, during and after, each with its photo */
  steps?: { when: string; title: string; text: string; photo: Shot }[];
  faqs?: { photo: Shot; items: { q: string; a: string }[] };
};
const VISIT: Shot[] = [
  { src: "/images/rah/find-team.jpg" },
  { src: "/images/rah/service-diagnostics.jpg" },
  { src: "https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0?w=1600&q=75&auto=format&fit=crop" },
];
const ASK: Shot = { src: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1600&q=75&auto=format&fit=crop", at: "40% 40%" };

/**
 * MRI is the sample: general information about the scan
 * (nhs.uk/tests-and-treatments/mri-scan), standing in until the hospital sends
 * its own or confirms it.
 */
const DETAILS: Record<Locale, Record<string, Details>> = {
  en: {
    "imaging/mri": {
      text: "An MRI scan shows the inside of the body in fine detail, from the brain and spine to the heart and joints. It uses a strong magnet instead of X-rays.",
      steps: [
        { photo: VISIT[0], when: "Before", title: "Leave metal at home.", text: "Take off jewellery, watches and hearing aids. Tell us about any implant, pacemaker or pregnancy." },
        { photo: VISIT[1], when: "During", title: "Lie back, stay still.", text: "The bed slides into the scanner. It is loud, so you wear earplugs or headphones, and we can hear you the whole time." },
        { photo: VISIT[2], when: "After", title: "Back to your day.", text: "You can eat and drink as normal. A radiologist studies the images and sends the result to your doctor." },
      ],
      faqs: {
        photo: ASK,
        items: [
          { q: "How long does it take?", a: "Usually between 15 minutes and an hour. It depends on the part of the body we scan." },
          { q: "Does it hurt?", a: "No. You won’t feel the scan itself, but you will hear loud bangs and clicks." },
          { q: "I don’t like small spaces. What can I do?", a: "Tell us before the scan. You may be able to have something to help you relax, or bring someone with you." },
          { q: "I have an implant. Can I still have an MRI?", a: "It depends on the implant. Tell us when you book, and bring its card if you have one." },
          { q: "Can I eat before the scan?", a: "It depends on the scan. We tell you how to prepare when you book." },
        ],
      },
    },
  },
  ar: {
    "imaging/mri": {
      text: "يُظهر الرنين المغناطيسي داخل الجسم بتفاصيل دقيقة، من الدماغ والعمود الفقري إلى القلب والمفاصل. ويعتمد على مغناطيس قوي بدل الأشعة السينية.",
      steps: [
        { photo: VISIT[0], when: "قبل", title: "اترك المعادن في المنزل.", text: "انزع المجوهرات والساعة وسمّاعات الأذن. وأخبرنا عن أي جهاز مزروع أو منظّم لضربات القلب أو حمل." },
        { photo: VISIT[1], when: "خلال", title: "استلقِ وابقَ ساكنًا.", text: "ينزلق السرير إلى داخل الجهاز. صوته مرتفع، لذلك تضع سدّادات أو سمّاعات للأذن، ونسمعك طوال الوقت." },
        { photo: VISIT[2], when: "بعد", title: "عُد إلى يومك.", text: "يمكنك الأكل والشرب كالمعتاد. ويدرس اختصاصي الأشعة الصور ويرسل النتيجة إلى طبيبك." },
      ],
      faqs: {
        photo: ASK,
        items: [
          { q: "كم يستغرق التصوير؟", a: "بين ربع ساعة وساعة عادةً، بحسب الجزء الذي نصوّره من الجسم." },
          { q: "هل هو مؤلم؟", a: "لا. لن تشعر بالتصوير نفسه، لكنك ستسمع أصواتًا مرتفعة." },
          { q: "أنزعج من الأماكن الضيقة، ماذا أفعل؟", a: "أخبرنا قبل التصوير. قد يمكنك أخذ دواء يساعدك على الاسترخاء، أو إحضار مرافق معك." },
          { q: "لديّ جهاز مزروع، هل يمكنني إجراء التصوير؟", a: "يعتمد ذلك على نوع الجهاز. أخبرنا عند الحجز، وأحضر بطاقته إن وُجدت." },
          { q: "هل يمكنني الأكل قبل التصوير؟", a: "يعتمد ذلك على نوع التصوير. نخبرك بكيفية التحضير عند الحجز." },
        ],
      },
    },
  },
};

export const servicePageWords = {
  en: { about: "About the service", visit: "Your visit", visitLines: ["What to expect."], faqs: "FAQs", faqLines: ["Good to know."], book: "Book now", contact: "Contact us" },
  ar: { about: "عن الخدمة", visit: "زيارتك", visitLines: ["ماذا تتوقّع."], faqs: "الأسئلة الشائعة", faqLines: ["معلومات تفيدك."], book: "احجز الآن", contact: "تواصل معنا" },
};
