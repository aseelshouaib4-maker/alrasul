import type { Locale } from "./content";

/**
 * Careers page copy, English and Arabic. PLACEHOLDER: the vacancies are samples
 * to judge the page with, and must be replaced by the hospital's own before the
 * page is shown to anyone.
 */
export const FIELDS = ["nursing", "medical", "technical", "admin"] as const;
export type Field = (typeof FIELDS)[number];

type Loc = { title: string; dept: string; line: string; needs: string; hours: string };
/** `posted`: year-month-day. `urgent`: the hospital needs it most; it comes first. */
type Raw = { slug: string; field: Field; part?: boolean; posted: string; urgent?: boolean; en: Loc; ar: Loc };
export type Vacancy = Loc & { slug: string; field: Field; part: boolean; posted: string; date: string; urgent: boolean };

const LIST: Raw[] = [
  {
    slug: "icu-nurse",
    field: "nursing",
    posted: "2026-12-20",
    urgent: true,
    en: {
      title: "Intensive care nurse",
      dept: "Intensive care",
      line: "Care for one or two patients a shift, beside the ICU team.",
      needs: "2 years in critical care",
      hours: "Rotating shifts",
    },
    ar: {
      title: "ممرّض/ة عناية مركزة",
      dept: "العناية المركزة",
      line: "رعاية مريض أو مريضين في كل مناوبة، مع فريق العناية.",
      needs: "سنتان في العناية الحرجة",
      hours: "مناوبات متغيّرة",
    },
  },
  {
    slug: "pharmacist",
    field: "medical",
    posted: "2026-12-16",
    part: true,
    en: { title: "Clinical pharmacist", dept: "Pharmacy", line: "Check every prescription and advise the wards.", needs: "Pharmacy licence", hours: "Mornings" },
    ar: { title: "صيدلي/ة سريري/ة", dept: "الصيدلية", line: "مراجعة كل وصفة وتقديم المشورة للأقسام.", needs: "إجازة في الصيدلة", hours: "فترة صباحية" },
  },
  {
    slug: "er-physician",
    field: "medical",
    posted: "2026-12-18",
    en: { title: "Emergency physician", dept: "Emergency", line: "Lead triage and treatment in a 24-hour department.", needs: "Board certified", hours: "Day and night shifts" },
    ar: { title: "طبيب/ة طوارئ", dept: "الطوارئ", line: "قيادة الفرز والعلاج في قسم يعمل على مدار الساعة.", needs: "شهادة اختصاص", hours: "مناوبات نهارية وليلية" },
  },
  {
    slug: "lab-tech",
    field: "technical",
    posted: "2026-12-09",
    part: true,
    en: { title: "Laboratory technologist", dept: "Laboratory", line: "Turn samples into results doctors can rely on.", needs: "Laboratory sciences degree", hours: "Evenings" },
    ar: { title: "فنّي/ة مختبر", dept: "المختبر", line: "تحويل العيّنات إلى نتائج يعتمد عليها الأطباء.", needs: "إجازة في العلوم المخبرية", hours: "فترة مسائية" },
  },
  {
    slug: "admissions",
    field: "admin",
    posted: "2026-12-14",
    en: {
      title: "Admissions officer",
      dept: "Front desk",
      line: "The first face patients meet, and the one who guides them in.",
      needs: "Arabic and English",
      hours: "Rotating shifts",
    },
    ar: { title: "موظف/ة دخول", dept: "الاستقبال", line: "أول من يستقبل المرضى ويرشدهم.", needs: "العربية والإنكليزية", hours: "مناوبات متغيّرة" },
  },
  {
    slug: "midwife",
    field: "nursing",
    posted: "2026-12-11",
    en: { title: "Midwife", dept: "Maternity", line: "Stay with families from the first hours to going home.", needs: "Midwifery degree", hours: "Rotating shifts" },
    ar: { title: "قابلة قانونية", dept: "الأمومة", line: "مرافقة العائلات من الساعات الأولى حتى العودة إلى المنزل.", needs: "إجازة في القبالة", hours: "مناوبات متغيّرة" },
  },
  {
    slug: "biomedical",
    field: "technical",
    posted: "2026-11-30",
    en: {
      title: "Biomedical engineer",
      dept: "Engineering",
      line: "Keep monitors, pumps and scanners safe and ready.",
      needs: "3 years in a hospital",
      hours: "Day shifts, on call",
    },
    ar: { title: "مهندس/ة طبي/ة حيوي/ة", dept: "الهندسة", line: "إبقاء أجهزة المراقبة والمضخّات والتصوير آمنة وجاهزة.", needs: "3 سنوات في مستشفى", hours: "نهارًا، مع مناوبة" },
  },
  {
    slug: "radiology-tech",
    field: "technical",
    posted: "2026-12-04",
    en: { title: "Radiology technologist", dept: "Diagnostics", line: "Run the CT and MRI rooms and keep patients at ease.", needs: "Radiology licence", hours: "Day shifts" },
    ar: { title: "فنّي/ة أشعة", dept: "التشخيص", line: "تشغيل غرف التصوير الطبقي والرنين وطمأنة المرضى.", needs: "إجازة في الأشعة", hours: "مناوبات نهارية" },
  },
];

const MONTHS: Record<Locale, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  ar: ["كانون الثاني", "شباط", "آذار", "نيسان", "أيار", "حزيران", "تموز", "آب", "أيلول", "تشرين الأول", "تشرين الثاني", "كانون الأول"],
};
const day = (iso: string, l: Locale) => {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[l][m - 1]} ${y}`;
};

export const vacancies = (l: Locale): Vacancy[] =>
  LIST.map((x) => ({ slug: x.slug, field: x.field, part: !!x.part, posted: x.posted, date: day(x.posted, l), urgent: !!x.urgent, ...x[l] }));

const en = {
  title: "Careers",
  description: "Open positions at Al-Rassoul Al-Aazam Hospital, Beirut.",
  fields: { all: "All", nursing: "Nursing", medical: "Medical", technical: "Technical", admin: "Administration" } as Record<Field | "all", string>,
  why: {
    label: "Work with us",
    lines: ["Care for Beirut", "with us."],
    lead: "Our wards, theatres and emergency department run day and night, and they run on the people in them.",
    // Only what the site already says about the hospital: no promises about training, pay or shifts.
    items: [
      { title: "One team", text: "Doctors, nurses and technicians, side by side." },
      { title: "Over 30 specialties", text: "Room to find the field that suits you." },
      { title: "Day and night", text: "An emergency department that never closes." },
      { title: "Beirut Cardiac Institution", text: "A center for the heart, in the same hospital." },
    ],
  },
  jobs: {
    label: "Open positions",
    lines: ["Join our team."],
    filter: "Field of work",
    full: "Full time",
    part: "Part time",
    posted: "Posted",
    none: "There are no open positions right now.",
    view: "View job",
    apply: "Apply",
    all: "All open positions",
    facts: { dept: "Department", type: "Job type", hours: "Hours", place: "Location", posted: "Posted" },
    place: "Al-Rassoul Al-Aazam Hospital, Beirut",
    about: "About the job",
    duties: "Responsibilities",
    asks: "Requirements",
  },
  send: {
    title: "Don’t see your job?",
    text: "Apply all the same, for any position.",
  },
  form: {
    label: "Application",
    lines: ["Tell us", "about you."],
    rolePh: "Choose a position",
    any: "Any position",
    search: "Search positions",
    none: "No matches",
    choose: "Choose",
    optional: "optional",
    drop: "Drop it here, or choose a file",
    rules: "PDF or Word, up to 5 MB",
    wrong: "Please choose a PDF or Word file under 5 MB.",
    remove: "Remove",
    required: "Please fill this in.",
    pick: "Please choose one.",
    badEmail: "Please check this address.",
    badPhone: "Please check this number.",
    badDate: "Please check this date.",
    back: "Back",
    next: "Next",
    send: "Send application",
    of: "of",
    sent: "Thank you",
    sentText: "Your application is complete.",
    done: "Done",
    again: "All open positions",
  },
};

const ar: typeof en = {
  title: "الوظائف",
  description: "الوظائف المتاحة في مستشفى الرسول الأعظم، بيروت.",
  fields: { all: "الكل", nursing: "التمريض", medical: "الطب", technical: "التقني", admin: "الإدارة" },
  why: {
    label: "العمل معنا",
    lines: ["لنرعَ بيروت", "معًا."],
    lead: "أقسامنا وغرف العمليات والطوارئ تعمل ليلًا نهارًا، بفضل من يعملون فيها.",
    items: [
      { title: "فريق واحد", text: "أطباء وممرّضون وفنّيون، جنبًا إلى جنب." },
      { title: "أكثر من 30 اختصاصًا", text: "مجال واسع لتجدوا ما يناسبكم." },
      { title: "ليلًا نهارًا", text: "قسم طوارئ لا يغلق أبوابه." },
      { title: "مركز بيروت للقلب", text: "مركز للقلب ضمن المستشفى نفسه." },
    ],
  },
  jobs: {
    label: "الوظائف المتاحة",
    lines: ["انضموا إلى طاقمنا."],
    filter: "مجال العمل",
    full: "دوام كامل",
    part: "دوام جزئي",
    posted: "نُشرت في",
    none: "لا وظائف متاحة حاليًا.",
    view: "عرض الوظيفة",
    apply: "تقديم الطلب",
    all: "كل الوظائف المتاحة",
    facts: { dept: "القسم", type: "نوع الدوام", hours: "ساعات العمل", place: "المكان", posted: "تاريخ النشر" },
    place: "مستشفى الرسول الأعظم، بيروت",
    about: "عن الوظيفة",
    duties: "المسؤوليات",
    asks: "المتطلبات",
  },
  send: {
    title: "لم تجدوا وظيفتكم؟",
    text: "قدّموا طلبكم في كل الأحوال، لأي وظيفة.",
  },
  form: {
    label: "طلب التوظيف",
    lines: ["عرّفونا", "بأنفسكم."],
    rolePh: "اختاروا وظيفة",
    any: "أي وظيفة",
    search: "ابحثوا عن وظيفة",
    none: "لا نتائج",
    choose: "اختاروا",
    optional: "اختياري",
    drop: "أفلتوا الملف هنا أو اختاروه",
    rules: "PDF أو Word، حتى 5 ميغابايت",
    wrong: "يرجى اختيار ملف PDF أو Word أصغر من 5 ميغابايت.",
    remove: "إزالة",
    required: "يرجى تعبئة هذه الخانة.",
    pick: "يرجى الاختيار.",
    badEmail: "يرجى التحقق من هذا العنوان.",
    badPhone: "يرجى التحقق من هذا الرقم.",
    badDate: "يرجى التحقق من هذا التاريخ.",
    back: "السابق",
    next: "التالي",
    send: "إرسال الطلب",
    of: "من",
    sent: "شكرًا لكم",
    sentText: "اكتمل طلبكم.",
    done: "تمّ",
    again: "كل الوظائف المتاحة",
  },
};

export const careersDictionaries: Record<Locale, typeof en> = { en, ar };
