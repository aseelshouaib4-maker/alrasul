import type { ArtName } from "@/components/departments/art";
import type { Locale } from "./content";

/**
 * Departments copy, English and Arabic: the page that lists them, and the page
 * each one opens (/departments/emergency). The departments and their services
 * are the hospital's own, from its site (alrassoul.org, Departments, December
 * 2026), shortened. The liver and transplant centre is listed there in Arabic
 * only. The doctors come from its public directory (lib/directory.ts).
 */
export const DEPARTMENTS = [
  "emergency",
  "outpatient",
  "pediatrics",
  "obstetrics",
  "neonatal",
  "intensive-care",
  "operations",
  "transplant",
  "imaging",
  "laboratory",
  "diagnostics",
  "dialysis",
  "physiotherapy",
  "hospitalization",
] as const;
export type DepartmentSlug = (typeof DEPARTMENTS)[number];
export const isDepartment = (v: string): v is DepartmentSlug => (DEPARTMENTS as readonly string[]).includes(v);

/** A service: its name, one short line, and its drawing (components/departments/art.tsx). */
export type Service = { name: string; text: string; art: ArtName };
export type Department = { slug: DepartmentSlug; name: string; text: string; services: Service[] };

const en = {
  title: "Departments",
  banner: { title: ["Specialist care."], lead: "All under one roof.", about: "Choose a department to see its doctors and services." },
  list: { eyebrow: "All departments", lines: ["Departments that fit", "every need."] },
  find: {
    eyebrow: "Find a doctor",
    lines: ["Who would you", "like to see?"],
    search: "Doctor’s name",
    specialty: "Specialty",
    all: "All specialties",
    allShort: "All",
    go: "Search",
    stats: { doctors: "Doctors", specialties: "Specialties", departments: "Departments" },
    book: "Book a visit",
    open: "View profile",
    showAll: "Show all",
    none: "No doctor found.",
    clear: "Clear the search",
  },
  page: {
    doctors: "Doctors",
    doctorsLines: ["Meet the team."],
    ourDoctors: "Our doctors",
    ourServices: "Our services",
    noDoctors: "This team’s doctors are not listed yet.",
    findOther: "Find a doctor",
    services: "Services",
    servicesLines: ["What we offer."],
    call: "Call 01 456 456",
    next: "Next department",
  },
  help: { eyebrow: "Need help?", lines: ["Not sure where", "to start?"], text: "Call us and we will guide you.", call: "Call 01 456 456" },
  tel: "+9611456456",
  items: [
    {
      slug: "emergency",
      name: "Emergency",
      text: "Open day and night.",
      services: [
        { art: "monitor", name: "Resuscitation room", text: "Ready for critical heart cases." },
        { art: "xray", name: "Emergency X-ray", text: "For emergency patients only." },
        { art: "bed", name: "Observation unit", text: "Watched around the clock." },
        { art: "teddy", name: "Children’s wing", text: "A space of their own." },
      ],
    },
    {
      slug: "outpatient",
      name: "Outpatient clinics",
      text: "See a specialist, morning to evening.",
      services: [
        { art: "stethoscope", name: "Specialist clinics", text: "Most specialties in one building." },
        { art: "eyelaser", name: "Retina laser", text: "Treats the retina." },
        { art: "eyescan", name: "Eye ultrasound", text: "Shows the inside of the eye." },
        { art: "retina", name: "Retinal imaging", text: "The retina’s arteries, in colour." },
      ],
    },
    {
      slug: "pediatrics",
      name: "Pediatrics",
      text: "From one month to 12 years.",
      services: [
        { art: "crib", name: "Children’s rooms", text: "With space for parents." },
        { art: "monitor", name: "Children’s intensive care", text: "Two fully equipped rooms." },
        { art: "blocks", name: "Playroom", text: "A break from the ward." },
        { art: "calendar", name: "Child health days", text: "Free check-ups, ages 4 to 10." },
      ],
    },
    {
      slug: "obstetrics",
      name: "Obstetrics & gynecology",
      text: "A UNICEF baby-friendly hospital.",
      services: [
        { art: "feet", name: "Labour & delivery", text: "Fully equipped delivery rooms." },
        { art: "bed", name: "Women’s ward", text: "14 beds and two suites." },
        { art: "incubator", name: "Newborn wing", text: "Safe, comfortable first days." },
      ],
    },
    {
      slug: "neonatal",
      name: "Neonatal intensive care",
      text: "For newborns who need more help.",
      services: [
        { art: "incubator", name: "Newborn intensive care", text: "A team trained for the smallest patients." },
        { art: "ambulance", name: "Referrals", text: "Newborns from across Lebanon." },
      ],
    },
    {
      slug: "intensive-care",
      name: "Intensive care",
      text: "Close care, every hour.",
      services: [
        { art: "monitor", name: "Critical care", text: "For serious conditions." },
        { art: "drip", name: "After surgery", text: "For critical surgical cases." },
        { art: "bed", name: "Close monitoring", text: "Up to 15 patients, day and night." },
      ],
    },
    {
      slug: "operations",
      name: "Operations",
      text: "Surgery, then close recovery.",
      services: [
        { art: "lamp", name: "Operating rooms", text: "Equipped for each surgical specialty." },
        { art: "drip", name: "Recovery", text: "Close care as you wake." },
      ],
    },
    {
      slug: "transplant",
      name: "Liver surgery & transplant",
      text: "For adults and children.",
      services: [
        { art: "liver", name: "Liver & kidney transplant", text: "From living or deceased donors." },
        { art: "pancreas", name: "Pancreas transplant", text: "Alone or with a kidney." },
        { art: "scalpel", name: "Tumour surgery", text: "Liver and pancreas." },
        { art: "monitor", name: "Transplant intensive care", text: "Three dedicated beds." },
      ],
    },
    {
      slug: "imaging",
      name: "Medical imaging",
      text: "The latest imaging technology.",
      services: [
        { art: "heart", name: "Cardiac CT", text: "640 slices, fast and clear." },
        { art: "scanner", name: "MRI", text: "The whole body, in 3D." },
        { art: "probe", name: "3D ultrasound", text: "Live images, no radiation." },
        { art: "carm", name: "Fluoroscopy", text: "Moving images of the vessels." },
      ],
    },
    {
      slug: "laboratory",
      name: "Laboratory",
      text: "Accurate results, on time.",
      services: [
        { art: "tubes", name: "Lab tests", text: "A wide range, done on site." },
        { art: "microscope", name: "Quality control", text: "Checked by an outside programme." },
      ],
    },
    {
      slug: "diagnostics",
      name: "Diagnostic services",
      text: "Tests led by specialists.",
      services: [
        { art: "stomach", name: "Endoscopy", text: "Stomach and bowel." },
        { art: "liver", name: "ERCP", text: "Bile ducts and pancreas." },
        { art: "brain", name: "EEG", text: "Brain activity." },
        { art: "leads", name: "EMG", text: "Muscles and nerves." },
        { art: "lungs", name: "Spirometry", text: "Lung strength." },
        { art: "jug", name: "Urometry", text: "Bladder function." },
        { art: "strip", name: "pH test", text: "Acid in the stomach." },
        { art: "gauge", name: "Manometry", text: "Pressure in the gut." },
      ],
    },
    {
      slug: "dialysis",
      name: "Renal dialysis",
      text: "Comfort and privacy at every session.",
      services: [
        { art: "dialysis", name: "Dialysis sessions", text: "With a dedicated, trained team." },
        { art: "kidneys", name: "Kidney clinic", text: "See a nephrologist." },
      ],
    },
    {
      slug: "physiotherapy",
      name: "Physiotherapy",
      text: "Move, heal, get back to life.",
      services: [
        { art: "wheelchair", name: "During your stay", text: "Therapy that starts on the ward." },
        { art: "dumbbell", name: "After you go home", text: "Sessions by appointment." },
      ],
    },
    {
      slug: "hospitalization",
      name: "Hospitalization",
      text: "Four floors, made for rest.",
      services: [
        { art: "bed", name: "Patient rooms", text: "Equipped, comfortable, private." },
        { art: "armchair", name: "Suites", text: "More space for you and family." },
      ],
    },
  ] as Department[],
};
export type DepartmentsDict = typeof en;

const ar: DepartmentsDict = {
  title: "الأقسام الطبية",
  banner: { title: ["رعاية متخصّصة."], lead: "تحت سقف واحد.", about: "اختر قسمًا لترى أطباءه وخدماته." },
  list: { eyebrow: "كل الأقسام", lines: ["أقسام تلبّي", "كل حاجة."] },
  find: {
    eyebrow: "ابحث عن طبيب",
    lines: ["أي طبيب", "تبحث عنه؟"],
    search: "اسم الطبيب",
    specialty: "الاختصاص",
    all: "كل الاختصاصات",
    allShort: "الكل",
    go: "ابحث",
    stats: { doctors: "طبيبًا", specialties: "اختصاصًا", departments: "قسمًا" },
    book: "احجز زيارة",
    open: "عرض الملف",
    showAll: "عرض الكل",
    none: "لم نجد طبيبًا بهذا الاسم.",
    clear: "امسح البحث",
  },
  page: {
    doctors: "الأطباء",
    doctorsLines: ["تعرّف إلى الفريق."],
    ourDoctors: "أطباؤنا",
    ourServices: "خدماتنا",
    noDoctors: "لم تُدرج أسماء أطباء هذا القسم بعد.",
    findOther: "ابحث عن طبيب",
    services: "الخدمات",
    servicesLines: ["ماذا نقدّم."],
    call: "اتصل على 01 456 456",
    next: "القسم التالي",
  },
  help: { eyebrow: "تحتاج إلى مساعدة؟", lines: ["لست متأكدًا", "من أين تبدأ؟"], text: "اتصل بنا وسنرشدك.", call: "اتصل على 01 456 456" },
  tel: "+9611456456",
  items: [
    {
      slug: "emergency",
      name: "الطوارئ",
      text: "مفتوح ليلًا ونهارًا.",
      services: [
        { art: "monitor", name: "غرفة الإنعاش", text: "مجهّزة لحالات القلب الخطرة." },
        { art: "xray", name: "أشعة الطوارئ", text: "خاصة بمرضى الطوارئ." },
        { art: "bed", name: "وحدة المراقبة", text: "مراقبة على مدار الساعة." },
        { art: "teddy", name: "جناح الأطفال", text: "مساحة خاصة بهم." },
      ],
    },
    {
      slug: "outpatient",
      name: "العيادات الخارجية",
      text: "زيارة اختصاصي، من الصباح حتى المساء.",
      services: [
        { art: "stethoscope", name: "عيادات الاختصاص", text: "معظم الاختصاصات في مبنى واحد." },
        { art: "eyelaser", name: "ليزر الشبكية", text: "لعلاج الشبكية." },
        { art: "eyescan", name: "التصوير الصوتي للعين", text: "يُظهر العين من الداخل." },
        { art: "retina", name: "تصوير شرايين الشبكية", text: "صور ملوّنة ودقيقة." },
      ],
    },
    {
      slug: "pediatrics",
      name: "الأطفال",
      text: "من عمر الشهر حتى 12 سنة.",
      services: [
        { art: "crib", name: "غرف الأطفال", text: "مع مكان مريح للأهل." },
        { art: "monitor", name: "العناية المركّزة للأطفال", text: "غرفتان مجهّزتان بالكامل." },
        { art: "blocks", name: "غرفة الألعاب", text: "استراحة من أجواء القسم." },
        { art: "calendar", name: "أيام صحة الطفل", text: "معاينة مجانية من 4 إلى 10 سنوات." },
      ],
    },
    {
      slug: "obstetrics",
      name: "التوليد والأمراض النسائية",
      text: "مستشفى صديق للأطفال بتصنيف اليونيسف.",
      services: [
        { art: "feet", name: "الولادة", text: "غرف ولادة مجهّزة بالكامل." },
        { art: "bed", name: "جناح النساء", text: "14 سريرًا وجناحان خاصان." },
        { art: "incubator", name: "جناح حديثي الولادة", text: "أيام أولى آمنة ومريحة." },
      ],
    },
    {
      slug: "neonatal",
      name: "العناية الفائقة لحديثي الولادة",
      text: "للمواليد الذين يحتاجون إلى رعاية أكبر.",
      services: [
        { art: "incubator", name: "عناية حديثي الولادة", text: "فريق متخصّص بأصغر المرضى." },
        { art: "ambulance", name: "استقبال الإحالات", text: "مواليد من مختلف المناطق اللبنانية." },
      ],
    },
    {
      slug: "intensive-care",
      name: "العناية الفائقة",
      text: "رعاية قريبة في كل ساعة.",
      services: [
        { art: "monitor", name: "رعاية الحالات الخطرة", text: "للإصابات والحالات الخطرة." },
        { art: "drip", name: "بعد الجراحة", text: "للحالات الجراحية الحرجة." },
        { art: "bed", name: "المراقبة الدقيقة", text: "حتى 15 مريضًا، ليلًا ونهارًا." },
      ],
    },
    {
      slug: "operations",
      name: "العمليات",
      text: "جراحة، ثم رعاية دقيقة للتعافي.",
      services: [
        { art: "lamp", name: "غرف العمليات", text: "مجهّزة لكل اختصاص جراحي." },
        { art: "drip", name: "الإنعاش", text: "رعاية قريبة بعد العملية." },
      ],
    },
    {
      slug: "transplant",
      name: "جراحة الكبد وزرع الأعضاء",
      text: "للبالغين والأطفال.",
      services: [
        { art: "liver", name: "زرع الكبد والكلى", text: "من متبرّع حي أو متوفى دماغيًا." },
        { art: "pancreas", name: "زرع البنكرياس", text: "وحده أو مع الكلية." },
        { art: "scalpel", name: "استئصال الأورام", text: "أورام الكبد والبنكرياس." },
        { art: "monitor", name: "عناية الزرع", text: "ثلاثة أسرّة مخصّصة." },
      ],
    },
    {
      slug: "imaging",
      name: "التصوير الطبي",
      text: "أحدث تقنيات التصوير.",
      services: [
        { art: "heart", name: "التصوير المقطعي للقلب", text: "640 مقطعًا، بسرعة ووضوح." },
        { art: "scanner", name: "الرنين المغناطيسي", text: "تصوير ثلاثي الأبعاد لكل الجسم." },
        { art: "probe", name: "التصوير الصوتي", text: "صور مباشرة ثلاثية الأبعاد." },
        { art: "carm", name: "التصوير التنظيري", text: "صور متحركة للشرايين." },
      ],
    },
    {
      slug: "laboratory",
      name: "التحاليل المخبرية",
      text: "نتائج دقيقة وسريعة.",
      services: [
        { art: "tubes", name: "التحاليل الطبية", text: "مجموعة واسعة داخل المستشفى." },
        { art: "microscope", name: "ضبط الجودة", text: "بإشراف برنامج خارجي." },
      ],
    },
    {
      slug: "diagnostics",
      name: "الخدمات التشخيصية",
      text: "فحوص بإشراف اختصاصيين.",
      services: [
        { art: "stomach", name: "التنظير الهضمي", text: "المعدة والأمعاء." },
        { art: "liver", name: "تنظير القنوات الصفراوية", text: "القنوات الصفراوية والبنكرياس." },
        { art: "brain", name: "تخطيط الدماغ", text: "نشاط الدماغ." },
        { art: "leads", name: "تخطيط العضلات", text: "العضلات والأعصاب." },
        { art: "lungs", name: "تخطيط التنفّس", text: "قدرة الرئتين." },
        { art: "jug", name: "تخطيط المسالك البولية", text: "عمل المثانة." },
        { art: "strip", name: "قياس الحموضة", text: "حموضة المعدة والمريء." },
        { art: "gauge", name: "قياس الضغط الهضمي", text: "الضغط داخل الجهاز الهضمي." },
      ],
    },
    {
      slug: "dialysis",
      name: "غسيل الكلى",
      text: "راحة وخصوصية في كل جلسة.",
      services: [
        { art: "dialysis", name: "جلسات الغسيل", text: "مع فريق متخصّص." },
        { art: "kidneys", name: "عيادة الكلى", text: "زيارة اختصاصي الكلى." },
      ],
    },
    {
      slug: "physiotherapy",
      name: "العلاج الفيزيائي",
      text: "للحركة والتعافي والعودة إلى الحياة.",
      services: [
        { art: "wheelchair", name: "خلال إقامتك", text: "علاج يبدأ من غرفتك." },
        { art: "dumbbell", name: "بعد عودتك إلى المنزل", text: "جلسات بموعد مسبق." },
      ],
    },
    {
      slug: "hospitalization",
      name: "الاستشفاء",
      text: "أربعة طوابق مهيّأة لراحتك.",
      services: [
        { art: "bed", name: "غرف المرضى", text: "مجهّزة ومريحة وخاصة." },
        { art: "armchair", name: "الأجنحة", text: "مساحة أوسع لك ولعائلتك." },
      ],
    },
  ],
};

export const departmentsDictionaries: Record<Locale, DepartmentsDict> = { en, ar };

/** "1 doctor", "17 doctors"; Arabic counts take one of four forms. */
const COUNTS = {
  doctors: { en: { one: "1 doctor", other: "# doctors" }, ar: { one: "طبيب واحد", two: "طبيبان", few: "# أطباء", many: "# طبيبًا", other: "# طبيب" } },
  years: {
    en: { one: "1 yr experience", other: "# yrs experience" },
    ar: { one: "خبرة سنة", two: "خبرة سنتين", few: "خبرة # سنوات", many: "خبرة # سنة", other: "خبرة # سنة" },
  },
  services: { en: { one: "1 service", other: "# services" }, ar: { one: "خدمة واحدة", two: "خدمتان", few: "# خدمات", many: "# خدمة", other: "# خدمة" } },
};
export function countOf(what: keyof typeof COUNTS, n: number, locale: Locale) {
  const forms: Record<string, string> = COUNTS[what][locale];
  return (forms[new Intl.PluralRules(locale).select(n)] ?? forms.other).replace("#", String(n));
}
