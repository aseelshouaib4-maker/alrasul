import type { ArtName } from "@/components/departments/art";
import { SHOW_SAMPLES, type Locale } from "./content";
import { directory, DOCTOR_SLUGS, slugOf, type Doctor } from "./directory";
import { DEPARTMENTS } from "./doctors";

/**
 * A doctor's page (site map: Doctors › Portfolio): Info, Achievements,
 * Podcasts, Services, Articles, Book Appointment.
 *
 * What is real: the name and the specialties, from the hospital's directory.
 * What follows from the specialty: the services, and the podcasts and articles
 * of the Media pages on its subject (credited there to a team, not to a doctor).
 * What only the hospital can say of a person (achievements, languages, clinic
 * days, years) goes in FACTS. These are real people, so nothing is made up
 * about them on the live site: a part without facts is left out there, and the
 * samples below stand in only while SHOW_SAMPLES is on (lib/content.ts).
 */

export type Achievement = { year: number; kind: string; title: string; text: string };
type Facts = { achievements?: Record<Locale, Achievement[]>; languages?: Record<Locale, string[]>; days?: number[] };

/** By slug, as in /doctors/norma-bazzi. `days`: 0 is Sunday. */
const FACTS: Record<string, Facts> = {};

type Kind = "visit" | "test" | "care";
type Row = [art: ArtName, kind: Kind, en: string, enText: string, ar: string, arText: string];
type Subject = "heart" | "children" | "women" | "nerves" | "joints" | "surgery" | "medicine";

/** The Media pages' episodes and articles on each subject, the closest first. */
const MEDIA: Record<Subject, { episodes: number[]; articles: string[] }> = {
  heart: { episodes: [12, 7, 14], articles: ["door-to-balloon", "valve-procedure", "low-dose-ct"] },
  children: { episodes: [13, 14, 8], articles: ["neonatal-jaundice", "sepsis-bundle", "triage-study"] },
  women: { episodes: [9, 7, 14], articles: ["anaemia-pregnancy", "neonatal-jaundice", "surgical-checklist"] },
  nerves: { episodes: [11, 12, 10], articles: ["triage-study", "low-dose-ct", "surgical-checklist"] },
  joints: { episodes: [10, 8, 7], articles: ["surgical-checklist", "low-dose-ct", "triage-study"] },
  surgery: { episodes: [8, 7, 10], articles: ["surgical-checklist", "low-dose-ct", "sepsis-bundle"] },
  medicine: { episodes: [8, 14, 7], articles: ["diabetes-clinic", "sepsis-bundle", "low-dose-ct"] },
};

/** Each specialty (its English name in lib/doctors.ts): its subject and three things people come for. */
const SPECIALTIES: Record<string, { on: Subject; does: Row[] }> = {
  Nutrition: {
    on: "medicine",
    does: [
      ["stethoscope", "visit", "Nutrition visit", "Your habits, your health and a plan that fits both.", "استشارة تغذية", "عاداتك وصحتك وخطة تناسبهما."],
      ["gauge", "test", "Body composition", "Weight, muscle and fat, measured and explained.", "تحليل تكوين الجسم", "قياس الوزن والعضل والدهون مع شرح النتائج."],
      ["calendar", "care", "Follow-up plan", "Regular check-ins to keep the plan working.", "خطة متابعة", "لقاءات منتظمة لتبقى الخطة ناجحة."],
    ],
  },
  Ophthalmology: {
    on: "surgery",
    does: [
      ["eyescan", "visit", "Eye exam", "Sight, eye pressure and the health of the eye.", "فحص العيون", "النظر وضغط العين وصحتها."],
      ["retina", "test", "Retinal imaging", "The back of the eye, seen in colour.", "تصوير الشبكية", "صور ملوّنة لقعر العين."],
      ["eyelaser", "care", "Retina laser", "Treats the retina without surgery.", "ليزر الشبكية", "علاج الشبكية من دون جراحة."],
    ],
  },
  "Ear, Nose and Throat": {
    on: "surgery",
    does: [
      ["stethoscope", "visit", "ENT visit", "Hearing, breathing, voice and balance.", "معاينة أنف أذن حنجرة", "السمع والتنفس والصوت والتوازن."],
      ["gauge", "test", "Hearing test", "Shows which sounds you hear well.", "فحص السمع", "يبيّن الأصوات التي تسمعها جيدًا."],
      ["scalpel", "care", "Sinus and tonsil surgery", "When medicine alone is not enough.", "جراحة الجيوب واللوزتين", "عندما لا يكفي الدواء وحده."],
    ],
  },
  Neurology: {
    on: "nerves",
    does: [
      ["brain", "visit", "Neurology visit", "Headaches, numbness, seizures and memory.", "معاينة أعصاب", "الصداع والتنميل والنوبات والذاكرة."],
      ["leads", "test", "EEG and EMG", "The activity of the brain, nerves and muscles.", "تخطيط الدماغ والأعصاب", "نشاط الدماغ والأعصاب والعضلات."],
      ["wheelchair", "care", "Care after a stroke", "Prevention and recovery, step by step.", "الرعاية بعد السكتة", "الوقاية والتعافي خطوة بخطوة."],
    ],
  },
  Endocrinology: {
    on: "medicine",
    does: [
      ["stethoscope", "visit", "Diabetes visit", "Your sugar levels, medicines and daily routine.", "معاينة السكري", "مستوى السكر والأدوية والروتين اليومي."],
      ["probe", "test", "Thyroid ultrasound", "A quick, painless look at the gland.", "تصوير الغدة الدرقية", "نظرة سريعة بلا ألم إلى الغدة."],
      ["tubes", "care", "Hormone treatment", "Balanced with regular blood tests.", "علاج الهرمونات", "يُضبط بفحوص دم منتظمة."],
    ],
  },
  "Obstetrics and Gynecology": {
    on: "women",
    does: [
      ["stethoscope", "visit", "Pregnancy follow-up", "From the first visit to the birth.", "متابعة الحمل", "من الزيارة الأولى حتى الولادة."],
      ["probe", "test", "3D ultrasound", "Live images, no radiation.", "تصوير صوتي ثلاثي الأبعاد", "صور مباشرة من دون إشعاع."],
      ["feet", "care", "Labour and delivery", "In fully equipped delivery rooms.", "الولادة", "في غرف ولادة مجهّزة بالكامل."],
    ],
  },
  "Pulmonary Diseases": {
    on: "medicine",
    does: [
      ["lungs", "visit", "Lung visit", "Cough, asthma and shortness of breath.", "معاينة الرئة", "السعال والربو وضيق التنفس."],
      ["gauge", "test", "Spirometry", "Measures how strongly you breathe.", "قياس التنفس", "يقيس قوة تنفسك."],
      ["bed", "care", "Sleep apnoea care", "Finding it and sleeping well again.", "علاج انقطاع النفس", "كشف المشكلة والنوم جيدًا من جديد."],
    ],
  },
  "Orthopedic Surgery": {
    on: "joints",
    does: [
      ["xray", "visit", "Bone and joint visit", "Pain, injuries and stiff joints.", "معاينة العظم والمفاصل", "الألم والإصابات وتيبّس المفاصل."],
      ["scalpel", "care", "Joint replacement", "Hip and knee, to move without pain.", "تبديل المفاصل", "الورك والركبة، لحركة بلا ألم."],
      ["dumbbell", "care", "Back to movement", "Exercises planned with physiotherapy.", "العودة إلى الحركة", "تمارين بالتنسيق مع العلاج الفيزيائي."],
    ],
  },
  Urology: {
    on: "surgery",
    does: [
      ["kidneys", "visit", "Urology visit", "Kidneys, bladder and prostate.", "معاينة المسالك البولية", "الكلى والمثانة والبروستات."],
      ["jug", "test", "Bladder tests", "Show how well the bladder works.", "فحوص المثانة", "تبيّن مدى سلامة عمل المثانة."],
      ["scalpel", "care", "Kidney stone treatment", "From medicine to keyhole surgery.", "علاج حصى الكلى", "من الدواء إلى الجراحة بالمنظار."],
    ],
  },
  "General Surgery": {
    on: "surgery",
    does: [
      ["stethoscope", "visit", "Surgical visit", "Whether you need surgery, and which.", "معاينة جراحية", "هل تحتاج إلى جراحة، وأيّها."],
      ["scalpel", "care", "Keyhole surgery", "Gallbladder, hernia and appendix.", "الجراحة بالمنظار", "المرارة والفتق والزائدة."],
      ["bed", "care", "Recovery follow-up", "Wound checks until you are well.", "متابعة التعافي", "العناية بالجرح حتى الشفاء."],
    ],
  },
  Pediatrics: {
    on: "children",
    does: [
      ["teddy", "visit", "Child check-up", "Growth, food, sleep and learning.", "معاينة الأطفال", "النمو والغذاء والنوم والتعلّم."],
      ["calendar", "care", "Vaccines", "On time, from birth to school age.", "اللقاحات", "في موعدها، من الولادة حتى المدرسة."],
      ["incubator", "care", "Newborn care", "The first weeks, for baby and parents.", "رعاية حديثي الولادة", "الأسابيع الأولى للطفل وأهله."],
    ],
  },
  Rheumatology: {
    on: "joints",
    does: [
      ["stethoscope", "visit", "Joint visit", "Swelling, stiffness and lasting pain.", "معاينة المفاصل", "التورّم والتيبّس والألم المستمر."],
      ["tubes", "test", "Inflammation tests", "Blood tests that point to the cause.", "فحوص الالتهاب", "فحوص دم تدلّ على السبب."],
      ["drip", "care", "Arthritis treatment", "Medicines that protect the joints.", "علاج التهاب المفاصل", "أدوية تحمي المفاصل."],
    ],
  },
  "Orthognathic Surgery": {
    on: "surgery",
    does: [
      ["stethoscope", "visit", "Jaw visit", "Bite, jaw pain and breathing.", "معاينة الفك", "الإطباق وألم الفك والتنفس."],
      ["scanner", "test", "Jaw imaging", "Plans the surgery in detail.", "تصوير الفك", "للتخطيط الدقيق للجراحة."],
      ["scalpel", "care", "Jaw surgery", "Sets the jaw in its right place.", "جراحة الفك", "تعيد الفك إلى مكانه الصحيح."],
    ],
  },
  "Gastrointestinal Diseases": {
    on: "medicine",
    does: [
      ["stomach", "visit", "Digestive visit", "Heartburn, bowel changes and pain.", "معاينة الجهاز الهضمي", "الحرقة واضطراب الأمعاء والألم."],
      ["gauge", "test", "Endoscopy", "A look inside the stomach and bowel.", "التنظير", "نظرة داخل المعدة والأمعاء."],
      ["liver", "care", "Liver follow-up", "Fatty liver, hepatitis and more.", "متابعة الكبد", "الكبد الدهني والالتهابات وغيرها."],
    ],
  },
  Neurosurgery: {
    on: "nerves",
    does: [
      ["brain", "visit", "Neurosurgery visit", "Brain, spine and trapped nerves.", "معاينة جراحة الأعصاب", "الدماغ والعمود الفقري والأعصاب المضغوطة."],
      ["scanner", "test", "MRI review", "Your images, explained to you.", "قراءة الرنين المغناطيسي", "شرح صورك لك."],
      ["scalpel", "care", "Spine surgery", "For slipped discs and nerve pressure.", "جراحة العمود الفقري", "للديسك وضغط الأعصاب."],
    ],
  },
  Electrocardiography: {
    on: "heart",
    does: [
      ["heart", "visit", "Heart rhythm visit", "Palpitations, fainting and missed beats.", "معاينة نظم القلب", "الخفقان والإغماء وعدم انتظام النبض."],
      ["monitor", "test", "ECG and Holter", "The heart’s rhythm, for a minute or a day.", "تخطيط القلب والهولتر", "نظم القلب لدقيقة أو ليوم كامل."],
      ["leads", "care", "Pacemaker care", "Fitting it, checking it, living with it.", "رعاية منظّم القلب", "تركيبه وفحصه والعيش معه."],
    ],
  },
  "Cardiac Surgery": {
    on: "heart",
    does: [
      ["heart", "visit", "Surgical visit", "Your options, clearly explained.", "معاينة جراحية", "خياراتك بشرح واضح."],
      ["scalpel", "care", "Bypass and valve surgery", "Open-heart surgery with a full team.", "جراحة الشرايين والصمامات", "جراحة قلب مفتوح مع فريق كامل."],
      ["bed", "care", "After heart surgery", "Follow-up from the ward to your home.", "بعد جراحة القلب", "متابعة من القسم حتى المنزل."],
    ],
  },
  Cardiology: {
    on: "heart",
    does: [
      ["heart", "visit", "Heart check-up", "Pressure, cholesterol and family history.", "فحص القلب", "الضغط والكوليسترول وتاريخ العائلة."],
      ["monitor", "test", "ECG and echo", "How the heart beats and pumps.", "تخطيط القلب والإيكو", "كيف ينبض القلب ويضخّ."],
      ["carm", "care", "Catheterization", "Opens narrowed arteries without surgery.", "القسطرة", "تفتح الشرايين الضيّقة من دون جراحة."],
    ],
  },
  "Pediatric Cardiology": {
    on: "children",
    does: [
      ["heart", "visit", "Child heart check-up", "Murmurs, growth and energy.", "فحص قلب الطفل", "النفخات والنمو والنشاط."],
      ["probe", "test", "Heart ultrasound", "Painless images of a small heart.", "تصوير القلب بالصوت", "صور بلا ألم لقلب صغير."],
      ["teddy", "care", "Heart defect care", "Follow-up from birth onwards.", "رعاية تشوّهات القلب", "متابعة منذ الولادة."],
    ],
  },
  "Cardiac Imaging": {
    on: "heart",
    does: [
      ["probe", "test", "Heart ultrasound", "The valves and chambers, moving.", "تصوير القلب بالصوت", "الصمامات والحجرات أثناء الحركة."],
      ["scanner", "test", "Cardiac CT", "Clear images of the arteries.", "التصوير الطبقي للقلب", "صور واضحة للشرايين."],
      ["heart", "visit", "Results visit", "What the images show, and what is next.", "شرح النتائج", "ما تُظهره الصور وما الخطوة التالية."],
    ],
  },
  Dermatology: {
    on: "medicine",
    does: [
      ["stethoscope", "visit", "Skin visit", "Rashes, acne, hair and nails.", "معاينة الجلد", "الطفح وحبّ الشباب والشعر والأظافر."],
      ["microscope", "test", "Mole check", "Close-up images, and a sample if needed.", "فحص الشامات", "صور مكبّرة، وعيّنة عند الحاجة."],
      ["lamp", "care", "Light treatment", "For psoriasis, eczema and vitiligo.", "العلاج بالضوء", "للصدفية والإكزيما والبهاق."],
    ],
  },
  "Hematology & Oncology": {
    on: "medicine",
    does: [
      ["stethoscope", "visit", "First visit", "Your results and a clear plan.", "الزيارة الأولى", "نتائجك وخطة واضحة."],
      ["tubes", "test", "Blood tests", "Anaemia, clotting and blood cells.", "فحوص الدم", "فقر الدم والتخثّر وخلايا الدم."],
      ["drip", "care", "Chemotherapy", "Given and watched by a trained team.", "العلاج الكيميائي", "بإشراف فريق متخصّص."],
    ],
  },
  Psychiatry: {
    on: "nerves",
    does: [
      ["armchair", "visit", "First conversation", "Private, unhurried and without judgement.", "اللقاء الأول", "بخصوصية وهدوء ومن دون أحكام."],
      ["brain", "care", "Treatment plan", "Therapy, medicine or both.", "خطة علاج", "علاج نفسي أو دوائي أو كلاهما."],
      ["calendar", "care", "Follow-up", "Regular visits at your own pace.", "المتابعة", "زيارات منتظمة تناسبك."],
    ],
  },
  "Pediatric Hematology & Oncology": {
    on: "children",
    does: [
      ["teddy", "visit", "Family visit", "Time for every question you have.", "زيارة العائلة", "وقت لكل أسئلتكم."],
      ["tubes", "test", "Blood tests", "Anaemia, clotting and blood cells.", "فحوص الدم", "فقر الدم والتخثّر وخلايا الدم."],
      ["drip", "care", "Cancer treatment", "Given with children in mind.", "علاج الأورام", "بطريقة تراعي الأطفال."],
    ],
  },
  Nephrology: {
    on: "medicine",
    does: [
      ["kidneys", "visit", "Kidney visit", "Kidney function and blood pressure.", "معاينة الكلى", "وظائف الكلى وضغط الدم."],
      ["tubes", "test", "Kidney tests", "Simple blood and urine tests.", "فحوص الكلى", "فحوص بسيطة للدم والبول."],
      ["dialysis", "care", "Dialysis", "With a dedicated, trained team.", "غسيل الكلى", "مع فريق متخصّص ومدرّب."],
    ],
  },
  "Infectious Diseases": {
    on: "medicine",
    does: [
      ["stethoscope", "visit", "Infection visit", "Fevers and infections that keep returning.", "معاينة الالتهابات", "الحرارة والالتهابات المتكرّرة."],
      ["microscope", "test", "Lab cultures", "Find the germ and the right medicine.", "الزرع المخبري", "لمعرفة الجرثومة والدواء المناسب."],
      ["drip", "care", "Antibiotic treatment", "The right one, for the right time.", "العلاج بالمضادات", "المضاد الصحيح للمدة الصحيحة."],
    ],
  },
  "Pediatric Gastroenterology": {
    on: "children",
    does: [
      ["stomach", "visit", "Child digestive visit", "Tummy pain, feeding and growth.", "معاينة هضمية للأطفال", "ألم البطن والتغذية والنمو."],
      ["strip", "test", "Reflux and allergy tests", "Find what upsets the stomach.", "فحوص الارتداد والحساسية", "لمعرفة ما يزعج المعدة."],
      ["gauge", "care", "Child endoscopy", "Done gently, while your child sleeps.", "تنظير الأطفال", "بلطف وأثناء نوم الطفل."],
    ],
  },
  "Pediatric Neurology": {
    on: "children",
    does: [
      ["brain", "visit", "Child neurology visit", "Seizures, headaches and development.", "معاينة أعصاب الأطفال", "النوبات والصداع والتطوّر."],
      ["leads", "test", "Child EEG", "The brain’s activity, without pain.", "تخطيط دماغ الأطفال", "نشاط الدماغ من دون ألم."],
      ["blocks", "care", "Epilepsy care", "Treatment that fits home and school.", "رعاية الصرع", "علاج يناسب البيت والمدرسة."],
    ],
  },
  "Pediatric General Surgery": {
    on: "children",
    does: [
      ["teddy", "visit", "Surgical visit", "What will happen, explained to both of you.", "معاينة جراحية", "شرح ما سيحدث لك ولطفلك."],
      ["scalpel", "care", "Day surgery", "Hernia and more, home the same day.", "جراحة اليوم الواحد", "الفتق وغيره، والعودة في اليوم نفسه."],
      ["crib", "care", "Newborn surgery", "With the newborn intensive care team.", "جراحة حديثي الولادة", "مع فريق العناية بحديثي الولادة."],
    ],
  },
  "Vascular Surgery": {
    on: "heart",
    does: [
      ["stethoscope", "visit", "Vessel visit", "Leg pain, swelling and varicose veins.", "معاينة الشرايين والأوردة", "ألم الساق والتورّم والدوالي."],
      ["probe", "test", "Vessel ultrasound", "Shows how the blood flows.", "تصوير الأوعية بالصوت", "يُظهر جريان الدم."],
      ["carm", "care", "Opening arteries", "Through a small puncture or surgery.", "فتح الشرايين", "عبر ثقب صغير أو بالجراحة."],
    ],
  },
  "Pediatric Endocrinology": {
    on: "children",
    does: [
      ["teddy", "visit", "Growth visit", "Height, weight and puberty.", "معاينة النمو", "الطول والوزن والبلوغ."],
      ["tubes", "test", "Hormone tests", "A small sample, clear answers.", "فحوص الهرمونات", "عيّنة صغيرة وإجابات واضحة."],
      ["calendar", "care", "Child diabetes care", "For your child, home and school.", "رعاية سكري الأطفال", "للطفل والبيت والمدرسة."],
    ],
  },
};

/** Stand-ins, only while SHOW_SAMPLES is on: the same four for everyone, so no one takes them for the person's own. */
const SAMPLE: Record<Locale, (role: string) => Achievement[]> = {
  en: (role) => [
    { year: 2025, kind: "Award", title: "Excellence in patient care", text: "Chosen by patients and colleagues for clear, kind and careful treatment." },
    { year: 2022, kind: "Research", title: "Study on faster recovery", text: "Two years of results that changed how patients are followed after treatment." },
    { year: 2018, kind: "Teaching", title: "Trainer of resident doctors", text: "Weekly teaching on the ward for the next generation of specialists." },
    { year: 2014, kind: "Certification", title: "Board certified", text: `Specialist certification in ${role}, renewed every five years.` },
  ],
  ar: (role) => [
    { year: 2025, kind: "جائزة", title: "التميّز في رعاية المرضى", text: "باختيار المرضى والزملاء، تقديرًا لعلاج واضح ولطيف ودقيق." },
    { year: 2022, kind: "بحث علمي", title: "دراسة حول تسريع التعافي", text: "نتائج سنتين غيّرت طريقة متابعة المرضى بعد العلاج." },
    { year: 2018, kind: "تعليم", title: "تدريب الأطباء المقيمين", text: "تعليم أسبوعي في القسم للجيل القادم من الاختصاصيين." },
    { year: 2014, kind: "شهادة", title: "شهادة الاختصاص", text: `شهادة اختصاص في ${role}، تُجدَّد كل خمس سنوات.` },
  ],
};
const SAMPLE_LANGUAGES: Record<Locale, string[]> = { en: ["Arabic", "English"], ar: ["العربية", "الإنكليزية"] };
const SAMPLE_DAYS = [
  [1, 3, 5],
  [2, 4],
  [1, 4],
  [2, 3, 6],
];

export type DoctorService = { art: ArtName; kind: string; name: string; text: string };
export type Portfolio = {
  doctor: Doctor;
  achievements: Achievement[];
  languages: string[];
  /** short names of the days, first to last */
  days: string[];
  /** the same days as numbers, 0 is Sunday */
  weekdays: number[];
  services: DoctorService[];
  episodes: number[];
  articles: string[];
};

/** Everyone in the directory, in either language. */
export const portfolioSlugs = () => DOCTOR_SLUGS;

/**
 * A doctor's page in one language. The two directories do not list exactly the
 * same people: someone listed only in the other language keeps the name as it
 * is written there, so that changing the language never leads nowhere.
 */
export function portfolioOf(locale: Locale, slug: string): Portfolio | undefined {
  const other: Locale = locale === "en" ? "ar" : "en";
  let doctor = directory(locale).find((d) => d.slug === slug);
  if (!doctor) {
    const there = directory(other).find((d) => d.slug === slug);
    if (!there) return;
    doctor = { ...there, roles: DEPARTMENTS.filter((s) => s.doctors[other].some((n) => slugOf(n) === slug)).map((s) => s[locale]) };
  }
  const spec = SPECIALTIES[DEPARTMENTS.find((s) => s[locale] === doctor.roles[0])!.en];
  const facts = FACTS[slug] ?? {};
  const seed = [...slug].reduce((n, c) => n + c.charCodeAt(0), 0);
  const days = facts.days ?? (SHOW_SAMPLES ? SAMPLE_DAYS[seed % SAMPLE_DAYS.length] : []);
  const t = portfolioDictionaries[locale];
  const at = locale === "en" ? 2 : 4;
  return {
    doctor,
    achievements: facts.achievements?.[locale] ?? (SHOW_SAMPLES ? SAMPLE[locale](doctor.roles[0]) : []),
    languages: facts.languages?.[locale] ?? (SHOW_SAMPLES ? SAMPLE_LANGUAGES[locale] : []),
    days: days.map((d) => t.week[d]),
    weekdays: days,
    services: spec.does.map((r) => ({ art: r[0], kind: t.kinds[r[1]], name: r[at], text: r[at + 1] })),
    ...MEDIA[spec.on],
  };
}

const en = {
  doctors: "Our doctors",
  book: "Book a visit",
  week: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  kinds: { visit: "Clinic visit", test: "Test", care: "Treatment" } as Record<Kind, string>,
  info: {
    label: "Info",
    days: "Clinic days",
    languages: "Languages",
    where: "Where",
    clinics: "Outpatient clinics",
    years: "Years of experience",
    podcasts: "Podcasts",
    articles: "Articles",
  },
  achievements: { label: "Achievements", lines: ["Milestones", "along the way."], prev: "Previous achievement", next: "Next achievement" },
  podcasts: { label: "Podcasts", lines: ["Listen and", "learn more."] },
  services: { label: "Services", lines: ["How we can", "help you."], book: "Book" },
  articles: { label: "Articles", lines: ["Worth reading."] },
  appointment: {
    label: "Book Appointment",
    lines: ["Choose a day.", "We’ll call you."],
    service: "Service",
    servicePh: "Choose a service",
    day: "Day",
    find: "Search services",
    name: "Full name",
    submit: "Send request",
    required: "Please fill this in.",
    sent: "Thank you. We’ll call you to confirm the time.",
    again: "Book another visit",
    all: "See all doctors",
  },
};
export type PortfolioDict = typeof en;

const ar: PortfolioDict = {
  doctors: "أطباؤنا",
  book: "احجز زيارة",
  week: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  kinds: { visit: "معاينة", test: "فحص", care: "علاج" },
  info: {
    label: "معلومات",
    days: "أيام العيادة",
    languages: "اللغات",
    where: "المكان",
    clinics: "العيادات الخارجية",
    years: "سنوات الخبرة",
    podcasts: "بودكاست",
    articles: "مقالات",
  },
  achievements: { label: "الإنجازات", lines: ["محطات", "على الطريق."], prev: "الإنجاز السابق", next: "الإنجاز التالي" },
  podcasts: { label: "بودكاست", lines: ["استمعوا", "واعرفوا أكثر."] },
  services: { label: "الخدمات", lines: ["كيف يمكننا", "مساعدتكم."], book: "احجز" },
  articles: { label: "المقالات", lines: ["تستحق القراءة."] },
  appointment: {
    label: "حجز موعد",
    lines: ["اختاروا اليوم،", "ونتصل بكم."],
    service: "الخدمة",
    servicePh: "اختر خدمة",
    day: "اليوم",
    find: "ابحث في الخدمات",
    name: "الاسم الكامل",
    submit: "إرسال الطلب",
    required: "يرجى تعبئة هذا الحقل.",
    sent: "شكرًا لكم. سنتصل بكم لتأكيد الموعد.",
    again: "حجز زيارة أخرى",
    all: "جميع الأطباء",
  },
};

export const portfolioDictionaries: Record<Locale, PortfolioDict> = { en, ar };
