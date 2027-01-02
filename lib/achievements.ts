import type { StorySection } from "@/components/media/Story";
import { STORY_MEDIA } from "./testImages";
import type { Locale } from "./content";
import { aboutDictionaries } from "./about";
import { DEPARTMENTS } from "./doctors";
import type { DepartmentSlug } from "./departments";

/**
 * Achievements (site map: Achievements), on two pages since 2026-12-30 (Bayan):
 * Success stories (medical firsts, research) and Certificates & recognitions
 * (certificates, awards). Every achievement below is
 * PLACEHOLDER content, to be replaced with RAH's own documented ones: the
 * brand guide (v1.3, pages 20 and 58) publishes no achievement or figure
 * without a source. Each is credited to a team, never to one person (page 60).
 * The heart transplant is Bayan's example of one (2026-12-30), not a confirmed fact.
 */
export const CATEGORIES = ["cert", "award", "first", "research"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Which kinds each of the two pages holds. */
export const PAGES = { stories: ["first", "research"], certificates: ["cert", "award"] } as const satisfies Record<string, readonly Category[]>;
export type AchievementsPage = keyof typeof PAGES;
export const PAGE_PATHS: Record<AchievementsPage, string> = { stories: "/achievements/success-stories", certificates: "/achievements/certificates" };

export type Achievement = { slug: string; cat: Category; year: number; title: string; team: string };

const LIST: { slug: string; cat: Category; year: number; en: [title: string, team: string]; ar: [title: string, team: string] }[] = [
  { slug: "transplant", cat: "first", year: 2026, en: ["First hospital to do a successful heart transplant", "Beirut Cardiac Institution"], ar: ["أول مستشفى يُجري عملية زراعة قلب ناجحة", "مركز بيروت للقلب"] },
  { slug: "patient-safety", cat: "cert", year: 2026, en: ["Patient safety accreditation", "Quality team"], ar: ["اعتماد سلامة المرضى", "فريق الجودة"] },
  { slug: "valve", cat: "first", year: 2026, en: ["First minimally invasive valve procedure", "Beirut Cardiac Institution"], ar: ["أول إجراء صمام بأقل تدخل جراحي", "مركز بيروت للقلب"] },
  { slug: "infection-control", cat: "cert", year: 2026, en: ["Infection control certificate", "Infection prevention team"], ar: ["شهادة مكافحة العدوى", "فريق الوقاية من العدوى"] },
  { slug: "nursing", cat: "award", year: 2025, en: ["Nursing excellence award", "Nursing department"], ar: ["جائزة التميز التمريضي", "قسم التمريض"] },
  { slug: "laboratory", cat: "cert", year: 2025, en: ["Laboratory quality certificate", "Laboratory"], ar: ["شهادة جودة المختبر", "المختبر"] },
  { slug: "triage", cat: "research", year: 2025, en: ["Emergency triage study", "Emergency department"], ar: ["دراسة الفرز في الطوارئ", "قسم الطوارئ"] },
  { slug: "renewal", cat: "cert", year: 2024, en: ["Hospital accreditation renewal", "The whole hospital"], ar: ["تجديد اعتماد المستشفى", "المستشفى كله"] },
  { slug: "green", cat: "award", year: 2024, en: ["Green hospital initiative", "Facilities team"], ar: ["مبادرة المستشفى الأخضر", "فريق المرافق"] },
  { slug: "heart-attack", cat: "research", year: 2024, en: ["Faster heart-attack care study", "Beirut Cardiac Institution"], ar: ["دراسة تسريع علاج النوبة القلبية", "مركز بيروت للقلب"] },
  { slug: "hybrid-theatre", cat: "first", year: 2023, en: ["First hybrid operating theatre", "Surgery department"], ar: ["أول غرفة عمليات هجينة", "قسم الجراحة"] },
  { slug: "newborn", cat: "award", year: 2023, en: ["Newborn care award", "Neonatal unit"], ar: ["جائزة رعاية حديثي الولادة", "وحدة حديثي الولادة"] },
  { slug: "low-dose", cat: "research", year: 2023, en: ["Lower-dose CT study", "Radiology department"], ar: ["دراسة التصوير المقطعي بجرعة أقل", "قسم الأشعة"] },
  { slug: "keyhole", cat: "first", year: 2022, en: ["First keyhole heart surgery", "Beirut Cardiac Institution"], ar: ["أول جراحة قلب بالمنظار", "مركز بيروت للقلب"] },
  { slug: "experience", cat: "award", year: 2022, en: ["Patient experience award", "Patient services"], ar: ["جائزة تجربة المريض", "خدمات المرضى"] },
  { slug: "home-care", cat: "first", year: 2021, en: ["First home-care team", "Nursing department"], ar: ["أول فريق رعاية منزلية", "قسم التمريض"] },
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

/**
 * A success story's own page. SAMPLE: the first lines only explain, in general, what
 * the subject is; the rest says what the hospital will tell there. No claim is made.
 */
const STORY_LEADS: Record<string, [en: string, ar: string]> = {
  transplant: ["A heart transplant replaces a failing heart with a healthy one from a donor.", "زراعة القلب هي استبدال قلب عاجز بقلب سليم من متبرّع."],
  valve: ["A minimally invasive valve procedure reaches the heart through a small opening instead of open surgery.", "يصل إجراء الصمام بأقل تدخل جراحي إلى القلب عبر فتحة صغيرة بدل الجراحة المفتوحة."],
  triage: ["Triage is how an emergency department decides who needs care first.", "الفرز هو الطريقة التي يحدد بها قسم الطوارئ من يحتاج إلى الرعاية أولًا."],
  "heart-attack": ["In a heart attack, every minute before the artery is reopened matters.", "في النوبة القلبية، كل دقيقة قبل إعادة فتح الشريان لها أهميتها."],
  "hybrid-theatre": ["A hybrid operating theatre brings surgery and live imaging together in one room.", "تجمع غرفة العمليات الهجينة بين الجراحة والتصوير المباشر في غرفة واحدة."],
  "low-dose": ["A lower-dose CT scan uses less radiation while keeping the image clear enough to read.", "يستخدم التصوير المقطعي بجرعة أقل إشعاعًا أقل مع صورة واضحة تكفي للقراءة."],
  keyhole: ["Keyhole heart surgery is done through small cuts, guided by a camera.", "تُجرى جراحة القلب بالمنظار عبر شقوق صغيرة وبتوجيه من كاميرا."],
  "home-care": ["Home care brings nurses to patients who find it hard to come to the hospital.", "تصل الرعاية المنزلية بالممرضين إلى المرضى الذين يصعب عليهم الحضور إلى المستشفى."],
};
const STORY_PARTS: Record<Locale, { title: string; text: string[] }[]> = {
  en: [
    { title: "How it happened", text: ["Sample text. The hospital will tell here how the work began, what made it difficult and how it was carried out, in a few short paragraphs."] },
    { title: "The team behind it", text: ["Sample text. The departments and teams who took part will be credited here."] },
    { title: "What it means for patients", text: ["Sample text. This part will explain what has changed for patients, and who to contact to know more."] },
  ],
  ar: [
    { title: "كيف تحقق ذلك", text: ["نص تجريبي. سيروي المستشفى هنا كيف بدأ العمل، وما الذي جعله صعبًا، وكيف أُنجز، في بضع فقرات قصيرة."] },
    { title: "الفريق وراء الإنجاز", text: ["نص تجريبي. ستُذكر هنا الأقسام والفرق التي شاركت."] },
    { title: "ماذا يعني ذلك للمرضى", text: ["نص تجريبي. سيوضح هذا الجزء ما الذي تغيّر للمرضى، وبمن يمكن الاتصال لمعرفة المزيد."] },
  ],
};
/** One sample story with everything a story can hold: photos, a pair, a video, a subheading, a highlight. */
const FULL_STORY: Record<Locale, StorySection[]> = {
  en: [
    {
      title: "How it happened",
      text: [
        "Sample text. The hospital will tell here how the work began: what patients needed, what was missing before, and what the first step was.",
        "Sample text. A second paragraph can follow the preparation, from the first meeting to the day itself. It can be as long as the story needs.",
      ],
      blocks: [
        { type: "highlight", text: "Sample highlight. The one sentence readers should remember stands out here." },
        { type: "photo", wide: true, src: STORY_MEDIA.wide, caption: "Sample photo, across the whole page. Its caption goes here." },
      ],
    },
    {
      title: "Step by step",
      text: ["Sample text. This part can take the reader through the work, one stage at a time, with photos beside each other where they help."],
      blocks: [
        { type: "sub", title: "Before", text: ["Sample text. How the patient and the team were prepared."] },
        { type: "pair", photos: [{ src: STORY_MEDIA.pair[0], caption: "Sample photo: getting ready." }, { src: STORY_MEDIA.pair[1], caption: "Sample photo: time with the patient." }] },
        { type: "sub", title: "On the day", text: ["Sample text. What happened on the day, told simply and with the patient's consent."] },
        { type: "film", ...STORY_MEDIA.film, play: "Play the video", caption: "Sample video. The hospital's own film will play here." },
      ],
    },
    { title: "The team behind it", text: ["Sample text. The departments and teams who took part will be credited here."], blocks: [{ type: "photo", src: STORY_MEDIA.photo, caption: "Sample photo. Its caption goes here." }] },
    { title: "What it means for patients", text: ["Sample text. This part will explain what has changed for patients, and who to contact to know more."] },
  ],
  ar: [
    {
      title: "كيف تحقق ذلك",
      text: [
        "نص تجريبي. سيروي المستشفى هنا كيف بدأ العمل: ما الذي احتاج إليه المرضى، وما الذي كان ينقص من قبل، وما كانت الخطوة الأولى.",
        "نص تجريبي. يمكن أن تتناول فقرة ثانية مرحلة التحضير، من الاجتماع الأول إلى يوم العمل نفسه، وبالطول الذي تحتاج إليه القصة.",
      ],
      blocks: [
        { type: "highlight", text: "جملة تجريبية بارزة. هنا تظهر الجملة التي نريد أن يتذكرها القارئ." },
        { type: "photo", wide: true, src: STORY_MEDIA.wide, caption: "صورة تجريبية بعرض الصفحة كلها، ويظهر شرحها هنا." },
      ],
    },
    {
      title: "خطوة بخطوة",
      text: ["نص تجريبي. يمكن أن يرافق هذا الجزء القارئ في مراحل العمل واحدة تلو الأخرى، مع صور متجاورة حيث تفيد."],
      blocks: [
        { type: "sub", title: "قبل العملية", text: ["نص تجريبي. كيف جرى تحضير المريض والفريق."] },
        { type: "pair", photos: [{ src: STORY_MEDIA.pair[0], caption: "صورة تجريبية: التحضير." }, { src: STORY_MEDIA.pair[1], caption: "صورة تجريبية: مع المريض." }] },
        { type: "sub", title: "يوم العملية", text: ["نص تجريبي. ما الذي حدث في ذلك اليوم، بأسلوب بسيط وبموافقة المريض."] },
        { type: "film", ...STORY_MEDIA.film, play: "تشغيل الفيديو", caption: "فيديو تجريبي. سيُعرض هنا فيلم المستشفى." },
      ],
    },
    { title: "الفريق وراء الإنجاز", text: ["نص تجريبي. ستُذكر هنا الأقسام والفرق التي شاركت."], blocks: [{ type: "photo", src: STORY_MEDIA.photo, caption: "صورة تجريبية، ويظهر شرحها هنا." }] },
    { title: "ماذا يعني ذلك للمرضى", text: ["نص تجريبي. سيوضح هذا الجزء ما الذي تغيّر للمرضى، وبمن يمكن الاتصال لمعرفة المزيد."] },
  ],
};
/** Every story, newest first, and one story with its text. */
export const stories = (l: Locale) => achievements(l).filter((x) => (PAGES.stories as readonly Category[]).includes(x.cat));
export const storyText = (l: Locale, slug: string) => ({ lead: STORY_LEADS[slug]?.[l === "en" ? 0 : 1] ?? "", parts: slug === "transplant" ? FULL_STORY[l] : STORY_PARTS[l] });

/** What the hospital does in a year. PLACEHOLDER, read from the About page's figures so the two agree; the ones About itself shows (beds, doctors, theatres) are left to it. */
export function yearFigures(l: Locale) {
  const { glance, year } = aboutDictionaries[l].numbers;
  const f = achievementsDictionaries[l].stats;
  return [
    ...year.items.map((x) => ({ label: x.label, value: x.value, unit: "" })),
    { label: f.happy, value: glance.items[5].value, unit: "%" },
  ];
}

const en = {
  title: "Achievements",
  banner: { lead: "Every one belongs to a team." },
  cats: { all: "All", cert: "Certificates", award: "Awards", first: "Medical firsts", research: "Research" },
  pages: { stories: "Success stories", certificates: "Certificates & recognitions" },
  all: { label: "All stories", lines: ["Every step forward."], filter: "Show", kind: "Type", year: "Year", years: "All years", more: "Show more", pages: "Pages", page: "Page", prev: "Previous page", next: "Next page", count: (n: number, of: number) => `${n} of ${of}` },
  stats: { title: "A year at RAH", happy: "Patient satisfaction" },
  story: { more: "More stories", sample: "Sample story" },
  rec: { label: "All certificates", lines: ["Certified care."], certificate: "Certificate", award: "Award", sample: "Sample" },
};

const ar: typeof en = {
  title: "الإنجازات",
  banner: { lead: "كل إنجاز ثمرة عمل فريق." },
  cats: { all: "الكل", cert: "شهادات", award: "جوائز", first: "إنجازات طبية أولى", research: "أبحاث" },
  pages: { stories: "إنجازات نوعية", certificates: "الشهادات والتقديرات" },
  all: { label: "جميع الإنجازات", lines: ["خطوة بعد خطوة."], filter: "عرض", kind: "النوع", year: "السنة", years: "كل السنوات", more: "عرض المزيد", pages: "الصفحات", page: "صفحة", prev: "الصفحة السابقة", next: "الصفحة التالية", count: (n: number, of: number) => `${n} من ${of}` },
  stats: { title: "عام في المستشفى", happy: "رضا المرضى" },
  story: { more: "المزيد من الإنجازات", sample: "قصة تجريبية" },
  rec: { label: "جميع الشهادات", lines: ["رعاية معتمدة."], certificate: "شهادة", award: "جائزة", sample: "نموذج" },
};

export const achievementsDictionaries: Record<Locale, typeof en> = { en, ar };
