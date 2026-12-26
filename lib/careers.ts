import type { Locale } from "./content";
import type { ArtName } from "@/components/careers/art";

/**
 * Careers page copy, English and Arabic. PLACEHOLDER: the vacancies, the four
 * reasons to join and the four steps are samples to judge the page with, and
 * must be replaced by the hospital's own before the page is shown to anyone.
 * The application's questions are the hospital's (see APPLICATION below).
 */
export const FIELDS = ["nursing", "medical", "technical", "admin"] as const;
export type Field = (typeof FIELDS)[number];

type Loc = { title: string; dept: string; line: string; needs: string; hours: string };
/** `posted`: year-month-day. `urgent`: the hospital needs it most; it takes the large card at the head of the list. */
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

/* ---------------------------------------------------------------------------
   The application. Its questions are those of the hospital's own form
   (alrassoul.org/en/job-apply, December 2026), set out in seven short parts;
   the email address and the CV are added. To change what is asked, change this
   list: the form draws itself from it.
   ------------------------------------------------------------------------- */
type L = Record<Locale, string>;
export type FieldDef = {
  k: string;
  label: L;
  type?: "text" | "tel" | "email" | "date" | "area" | "select" | "choice" | "level" | "role" | "file";
  options?: { v: string; l: L }[];
  /** may be left empty */
  opt?: boolean;
  /** takes the full width */
  wide?: boolean;
  /** what the browser may fill in by itself */
  auto?: string;
  /** asked only when another answer of the same group is one of these */
  when?: [string, string[]];
};
export type Group = {
  key: string;
  title?: L;
  hint?: L;
  cols?: 3;
  /** a group that can be filled in more than once */
  many?: { min: number; max: number; start: number; add: L };
  when?: [string, string[]];
  fields: FieldDef[];
};
/** `about`: what the part asks, in a few words; `sum`: the answer that stands for it once it is done. */
export type Part = { key: string; title: L; about: L; sum?: string; groups: Group[] };

const l = (en: string, ar: string): L => ({ en, ar });
const o = (v: string, en: string, ar: string) => ({ v, l: l(en, ar) });
const f = (k: string, en: string, ar: string, more: Partial<FieldDef> = {}): FieldDef => ({ k, label: l(en, ar), ...more });
export const LEVELS = [o("fair", "Fair", "مقبول"), o("good", "Good", "جيد"), o("excellent", "Excellent", "ممتاز")];
const language = (key: string, en: string, ar: string): Group => ({
  key,
  title: l(en, ar),
  fields: [f("listening", "Comprehension", "الفهم"), f("speaking", "Speaking", "المحادثة"), f("reading", "Reading", "القراءة"), f("writing", "Writing", "الكتابة")].map((x) => ({
    ...x,
    type: "level",
    opt: true,
  })),
});

export const APPLICATION: Part[] = [
  {
    key: "position",
    title: l("The job", "الوظيفة"),
    about: l("Branch and position", "الفرع والوظيفة"),
    sum: "position.role",
    groups: [
      {
        key: "position",
        fields: [
          f("branch", "Branch", "الفرع", { type: "choice", wide: true, options: [o("rah", "Al-Rassoul Al-Aazam", "الرسول الأعظم"), o("san-george", "San George", "سان جورج")] }),
          f("role", "Position", "الوظيفة المطلوبة", { type: "role", wide: true }),
          f("profession", "Your profession", "المهنة", { wide: true, auto: "organization-title" }),
        ],
      },
    ],
  },
  {
    key: "you",
    title: l("About you", "عنكم"),
    about: l("Name and contact", "الاسم ووسائل التواصل"),
    sum: "you.name",
    groups: [
      {
        key: "you",
        fields: [
          f("name", "Full name", "الاسم الكامل", { wide: true, auto: "name" }),
          f("father", "Father’s name", "اسم الأب"),
          f("mother", "Mother’s full name", "اسم الأم الكامل"),
          f("born", "Date of birth", "تاريخ الولادة", { type: "date", auto: "bday" }),
          f("birthplace", "Place of birth", "مكان الولادة"),
          f("nationality", "Nationality", "الجنسية"),
          f("phone", "Phone", "الهاتف", { type: "tel", auto: "tel" }),
          f("email", "Email address", "البريد الإلكتروني", { type: "email", wide: true, auto: "email" }),
          f("status", "Social status", "الوضع العائلي", {
            type: "choice",
            wide: true,
            options: [
              o("single", "Single", "أعزب/عزباء"),
              o("engaged", "Engaged", "خاطب/مخطوبة"),
              o("married", "Married", "متزوّج/ة"),
              o("divorced", "Divorced", "مطلّق/ة"),
              o("widowed", "Widowed", "أرمل/ة"),
            ],
          }),
        ],
      },
    ],
  },
  {
    key: "address",
    title: l("ID and address", "الهوية والعنوان"),
    about: l("ID card and home", "الهوية والسكن"),
    sum: "home.city",
    groups: [
      {
        key: "id",
        title: l("ID", "الهوية"),
        fields: [f("number", "ID number", "رقم الهوية"), f("place", "Place of issue", "مكان الإصدار"), f("mohafaza", "Mohafaza", "المحافظة"), f("qadaa", "Qada’a", "القضاء")],
      },
      {
        key: "home",
        title: l("Current address", "العنوان الحالي"),
        cols: 3,
        fields: [
          f("city", "City", "المدينة", { auto: "address-level2" }),
          f("area", "Area", "المنطقة"),
          f("street", "Street", "الشارع"),
          f("building", "Building", "المبنى"),
          f("floor", "Floor", "الطابق"),
          f("phone", "Home phone", "هاتف المنزل", { type: "tel" }),
          f("near", "Near", "بالقرب من", { wide: true }),
        ],
      },
    ],
  },
  {
    key: "education",
    title: l("Education", "الدراسة"),
    about: l("Studies and training", "الشهادات والتدريب"),
    sum: "edu.0.place",
    groups: [
      {
        key: "edu",
        title: l("Education", "المؤهّل"),
        many: { min: 1, max: 3, start: 1, add: l("Add education", "إضافة مؤهّل") },
        fields: [
          f("level", "Level", "المستوى", {
            type: "select",
            options: [
              o("primary", "Primary", "ابتدائي"),
              o("elementary", "Elementary", "متوسط"),
              o("secondary", "Secondary", "ثانوي"),
              o("technical", "Technical", "مهني"),
              o("university", "University", "جامعي"),
            ],
          }),
          f("place", "Institution", "المؤسسة التعليمية"),
          f("degree", "Degree", "الشهادة", {
            type: "select",
            when: ["level", ["technical", "university"]],
            options: ["BP", "BT", "TS", "LT", "BSc", "MSc"].map((x) => o(x, x, x)),
          }),
          f("major", "Major", "الاختصاص", { when: ["level", ["technical", "university"]] }),
          f("date", "Graduation date", "تاريخ التخرّج", { type: "date" }),
          f("language", "Language of study", "لغة الدراسة"),
        ],
      },
      {
        key: "training",
        title: l("Training", "الدورات"),
        many: { min: 0, max: 3, start: 0, add: l("Add training", "إضافة دورة") },
        fields: [
          f("name", "Training", "الدورة"),
          f("body", "Given by", "الجهة"),
          f("length", "Duration", "المدة", { opt: true }),
          f("date", "Date", "التاريخ", { type: "date", opt: true }),
        ],
      },
    ],
  },
  {
    key: "skills",
    title: l("Skills", "المهارات"),
    about: l("Languages and computer", "اللغات والكمبيوتر"),
    groups: [
      language("english", "English", "الإنكليزية"),
      language("french", "French", "الفرنسية"),
      {
        key: "computer",
        title: l("Computer", "الكمبيوتر"),
        fields: [f("office", "Microsoft Office", "مايكروسوفت أوفيس", { type: "level", opt: true }), f("internet", "Internet", "الإنترنت", { type: "level", opt: true })],
      },
      { key: "other", fields: [f("programs", "Other programs", "برامج أخرى", { opt: true, wide: true })] },
    ],
  },
  {
    key: "experience",
    title: l("Experience", "الخبرة"),
    about: l("Past work", "الأعمال السابقة"),
    sum: "work.0.place",
    groups: [
      {
        key: "work",
        title: l("Experience", "خبرة"),
        hint: l("First job? Go straight to the next part.", "أول وظيفة؟ انتقلوا إلى القسم التالي."),
        many: { min: 0, max: 3, start: 0, add: l("Add experience", "إضافة خبرة") },
        fields: [
          f("type", "Type", "النوع", {
            type: "choice",
            wide: true,
            options: [o("work", "Work", "عمل"), o("internship", "Internship", "تدريب"), o("volunteer", "Volunteering", "تطوّع"), o("other", "Other", "غير ذلك")],
          }),
          f("place", "Organization", "المؤسسة", { wide: true }),
          f("from", "Started", "تاريخ البدء", { type: "date" }),
          f("to", "Left", "تاريخ المغادرة", { type: "date", opt: true }),
          f("reason", "Reason for leaving", "سبب المغادرة", { opt: true, wide: true }),
        ],
      },
    ],
  },
  {
    key: "last",
    title: l("References", "المراجع"),
    about: l("People who know you, CV", "المعرّفون والسيرة الذاتية"),
    groups: [
      {
        key: "ref",
        title: l("Reference", "مرجع"),
        many: { min: 2, max: 3, start: 2, add: l("Add a reference", "إضافة مرجع") },
        fields: [
          f("name", "Name", "الاسم"),
          f("relation", "Relationship", "الصلة"),
          f("phone", "Phone", "الهاتف", { type: "tel" }),
          f("address", "Address", "العنوان", { opt: true }),
        ],
      },
      {
        key: "family",
        fields: [
          f("here", "Does a family member work at the hospital?", "هل يعمل أحد أفراد عائلتكم في المستشفى؟", {
            type: "choice",
            wide: true,
            options: [o("no", "No", "لا"), o("yes", "Yes", "نعم")],
          }),
        ],
      },
      {
        key: "kin",
        title: l("Family member", "أحد أفراد العائلة"),
        cols: 3,
        when: ["family.here", ["yes"]],
        many: { min: 1, max: 3, start: 1, add: l("Add a family member", "إضافة فرد") },
        fields: [f("name", "Name", "الاسم"), f("relation", "Relation", "القرابة"), f("job", "Job title", "الوظيفة")],
      },
      { key: "cv", fields: [f("file", "Your CV", "السيرة الذاتية", { type: "file", opt: true, wide: true })] },
    ],
  },
];

const en = {
  title: "Careers",
  banner: { title: ["Join", "the team."], lead: "Look after Beirut with us." },
  fields: { all: "All", nursing: "Nursing", medical: "Medical", technical: "Technical", admin: "Administration" } as Record<Field | "all", string>,
  why: {
    label: "Why join us",
    lines: ["A good place", "to grow."],
    items: [
      { art: "learn", title: "Keep learning", text: "Training all year round." },
      { art: "team", title: "Strong teams", text: "Doctors and nurses, side by side." },
      { art: "grow", title: "Move up", text: "A clear path in your field." },
      { art: "plan", title: "Planned shifts", text: "Your hours, known ahead." },
    ] as { art: ArtName; title: string; text: string }[],
  },
  jobs: {
    label: "Open positions",
    lines: ["Most needed now."],
    /** the title, "view all" and "show fewer" of the list beside a photo (Openings) */
    rowLines: ["We are hiring,", "most needed first."],
    viewAll: "View all positions",
    fewer: "Show fewer",
    top: "Most needed",
    filter: "Field of work",
    full: "Full time",
    part: "Part time",
    needs: "You bring",
    hours: "Hours",
    type: "Contract",
    apply: "Apply",
    close: "Close",
    view: "View more",
    layout: "Layout",
    grid: "Two per row",
    list: "One per row",
    sort: "Sort by",
    sorts: { new: "Newest first", old: "Oldest first", name: "Name" },
    other: "Another position",
    otherDept: "Any department",
    otherView: "Apply",
    otherText: "Not on the list? Send us your application.",
  },
  how: {
    label: "How it works",
    lines: ["Four steps to join."],
    stairLines: ["Four steps", "to join."],
    go: "Start now",
    steps: [
      { title: "Apply", text: "Seven short parts." },
      { title: "Review", text: "The department reads it." },
      { title: "Interview", text: "You meet the team." },
      { title: "Answer", text: "You hear from us." },
    ],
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
  banner: { title: ["انضمّوا", "إلى الفريق."], lead: "لنرعَ بيروت معًا." },
  fields: { all: "الكل", nursing: "التمريض", medical: "الطب", technical: "التقني", admin: "الإدارة" },
  why: {
    label: "لماذا نحن",
    lines: ["مكان", "تنمون فيه."],
    items: [
      { art: "learn", title: "تعلّم مستمر", text: "تدريب على مدار السنة." },
      { art: "team", title: "فريق متماسك", text: "أطباء وممرّضون، جنبًا إلى جنب." },
      { art: "grow", title: "تقدّم مهني", text: "مسار واضح في مجالكم." },
      { art: "plan", title: "دوام منظّم", text: "ساعات معروفة مسبقًا." },
    ],
  },
  jobs: {
    label: "الوظائف المتاحة",
    lines: ["الأكثر حاجة الآن."],
    rowLines: ["نوظّف الآن،", "والأكثر حاجة أولًا."],
    viewAll: "عرض كل الوظائف",
    fewer: "عرض أقل",
    top: "الأكثر حاجة",
    filter: "مجال العمل",
    full: "دوام كامل",
    part: "دوام جزئي",
    needs: "المطلوب",
    hours: "الدوام",
    type: "العقد",
    apply: "تقديم",
    close: "إغلاق",
    view: "عرض المزيد",
    layout: "طريقة العرض",
    grid: "وظيفتان في الصف",
    list: "وظيفة في الصف",
    sort: "الترتيب",
    sorts: { new: "الأحدث أولًا", old: "الأقدم أولًا", name: "الاسم" },
    other: "وظيفة أخرى",
    otherDept: "أي قسم",
    otherView: "تقديم",
    otherText: "لم تجدوا وظيفتكم؟ أرسلوا طلبكم.",
  },
  how: {
    label: "كيف تتقدّمون",
    lines: ["أربع خطوات للانضمام."],
    stairLines: ["أربع خطوات", "للانضمام."],
    go: "ابدأوا الآن",
    steps: [
      { title: "التقديم", text: "سبعة أقسام قصيرة." },
      { title: "المراجعة", text: "يقرأ القسم طلبكم." },
      { title: "المقابلة", text: "تلتقون بالفريق." },
      { title: "الجواب", text: "نتواصل معكم." },
    ],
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
