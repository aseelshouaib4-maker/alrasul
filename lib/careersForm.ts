import type { Locale } from "./content";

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
