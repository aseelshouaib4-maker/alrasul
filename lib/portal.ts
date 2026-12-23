import type { Locale } from "./content";
import type { IconName } from "@/components/icons";

/**
 * Patient portal copy, English and Arabic. PLACEHOLDER: logging in is a
 * preview (nothing is sent or checked), the file it opens is a made-up sample,
 * and the support steps must be confirmed by the hospital before launch.
 */
export const TOPICS = ["first", "code", "number", "relative"] as const;
export type Topic = (typeof TOPICS)[number];
/** The three steps that solve each problem, as icons. */
export const TOPIC_ICONS: Record<Topic, [IconName, IconName, IconName]> = {
  first: ["user", "mail", "clipboard"],
  code: ["clock", "mail", "message"],
  number: ["id-card", "phone", "check"],
  relative: ["user", "id-card", "check"],
};

/** Sample readings: the scale drawn, the normal band on it, and the value. */
export type Reading = {
  name: string;
  unit: string;
  value: number;
  low: number;
  high: number;
  from: number;
  to: number;
};
const READINGS: Omit<Reading, "name">[] = [
  { unit: "g/dL", value: 13.6, low: 12, high: 16, from: 8, to: 20 },
  { unit: "mg/dL", value: 104, low: 70, high: 99, from: 50, to: 130 },
  { unit: "ng/mL", value: 34, low: 20, high: 50, from: 0, to: 80 },
];
const readings = (names: [string, string, string]): Reading[] => READINGS.map((r, i) => ({ ...r, name: names[i] }));

/** What a booking is: each kind has its guide colour, its icon and its word. */
export const KINDS = ["visit", "lab", "scan", "therapy"] as const;
export type Kind = (typeof KINDS)[number];
export const KIND_ICONS: Record<Kind, IconName> = {
  visit: "stethoscope",
  lab: "flask",
  scan: "xray",
  therapy: "activity",
};
/**
 * PLACEHOLDER sample bookings, set on the visitor's own calendar so the
 * preview is always current: w weeks from this week, d days from its Monday
 * (no Sundays), from and to in hours between 8 and 15. what is the line in
 * dash.what; WHAT_DOCS says which doctor (lib/ourDoctors.ts) sees it, null
 * for the laboratory.
 */
export type Booking = {
  id: string;
  kind: Kind;
  what: number;
  w: number;
  d: number;
  from: number;
  to: number;
};
export const WHAT_DOCS: (string | null)[] = ["saad", null, "chahin", "najjar", "chahin", "berro"];
/** Visits whose result needs a follow-up: said with a different icon and word, not colour alone. */
export const WHAT_FLAG = [false, true, false, false, false, false];
export const BOOKINGS: Booking[] = [
  { id: "a0", kind: "visit", what: 2, w: -2, d: 1, from: 10, to: 11 },
  { id: "a1", kind: "visit", what: 0, w: -1, d: 0, from: 9, to: 10 },
  { id: "a2", kind: "lab", what: 1, w: -1, d: 2, from: 8, to: 9 },
  { id: "a3", kind: "scan", what: 3, w: -1, d: 4, from: 11, to: 12 },
  { id: "b1", kind: "therapy", what: 4, w: 0, d: 0, from: 8, to: 9 },
  { id: "b2", kind: "visit", what: 5, w: 0, d: 1, from: 10, to: 11.5 },
  { id: "b3", kind: "lab", what: 1, w: 0, d: 2, from: 8, to: 9 },
  { id: "b4", kind: "visit", what: 0, w: 0, d: 3, from: 9, to: 10 },
  { id: "b5", kind: "therapy", what: 4, w: 0, d: 4, from: 13, to: 14 },
  { id: "b6", kind: "visit", what: 2, w: 0, d: 5, from: 11, to: 12 },
  { id: "c1", kind: "therapy", what: 4, w: 1, d: 0, from: 12, to: 13 },
  { id: "c2", kind: "scan", what: 3, w: 1, d: 1, from: 9, to: 10 },
  { id: "c3", kind: "visit", what: 5, w: 1, d: 3, from: 10, to: 11 },
  { id: "d1", kind: "therapy", what: 4, w: 2, d: 2, from: 12, to: 13 },
];

/**
 * What a first-time patient tells the hospital, once. Choices are kept as keys,
 * so the file reads in either language. PLACEHOLDER: the hospital must confirm
 * the list of questions, and who may see the answers, before launch.
 */
export const JOIN = ["you", "contact", "health", "cover", "check"] as const;
export type JoinStep = (typeof JOIN)[number];
export const BLOODS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type Gender = "f" | "m";
export type Rel = "spouse" | "parent" | "child" | "sibling" | "other";
export type Cond = "none" | "diabetes" | "pressure" | "heart" | "asthma" | "kidney" | "other";
export type Payer = "nssf" | "private" | "fund" | "self";
export type Profile = {
  email: string;
  name: string;
  birth: string;
  gender: Gender | "";
  idNo: string;
  file: string;
  phone: string;
  city: string;
  ecName: string;
  ecRel: Rel | "";
  ecPhone: string;
  blood: string;
  allergy: "yes" | "no" | "";
  allergies: string;
  conditions: Cond[];
  condText: string;
  meds: string;
  payer: Payer | "";
  insurer: string;
  policy: string;
};
export const EMPTY: Profile = {
  email: "",
  name: "",
  birth: "",
  gender: "",
  idNo: "",
  file: "",
  phone: "",
  city: "",
  ecName: "",
  ecRel: "",
  ecPhone: "",
  blood: "",
  allergy: "",
  allergies: "",
  conditions: [],
  condText: "",
  meds: "",
  payer: "",
  insurer: "",
  policy: "",
};
/** Digits only, whichever keyboard they come from (٠١٢ and ۰۱۲ count too). */
export const digits = (s: string) =>
  s
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, "");

/** The dashboard's places, switched from the rail. */
export const VIEWS = ["top", "sched", "hist", "docs", "book"] as const;
export type View = (typeof VIEWS)[number];
/** A sample file: what it reports (rows; a blood test shows the readings), and the booking it came from. */
type File = { name: string; size: string; of: string | null; rows: [string, string][] };

const en = {
  title: "Patient portal",
  lead: "Results, visits and appointments, in one private file.",
  login: {
    form: "Sign in",
    code: "6-digit code",
    badCode: "Enter all 6 digits.",
    enter: "Sign in",
    wait: "New code in",
    resend: "Send a new code",
    resent: "New code sent.",
    demo: "Preview: no email is sent. Type any 6 digits.",
    safe: "We never ask for your code by phone.",
    help: "Need help?",
    make: "Create account",
    email: "Email",
    pass: "Password",
    show: "Show password",
    hide: "Hide password",
    forgot: "Forgot password",
    agree: "I agree that the hospital keeps my health file.",
    sentEmail: "Sent to",
    confirm: "Confirm my email",
    reset: "Reset your password",
    resetGo: "Send me a link",
    resetDone: "If this email has an account, a link is on its way. Preview: no email is sent.",
    badEmail: "Enter a full email, like name@example.com.",
    badPass: "Enter your password.",
    badNew: "Your password needs all three.",
    rules: ["At least 8 characters", "A number or a symbol", "Small and capital letters"],
    met: "done",
    again: "Password again",
    badAgain: "The two passwords are not the same.",
    have: "Have an account?",
    site: "Back to the website",
    leadUp: "Takes about 3 minutes.",
    leadReset: "We send a link to your email.",
    badAgree: "Tick this box to go on.",
    welcome: "Welcome back",
    leadIn: "Please enter your details.",
    keep: "Remember for 30 days",
    googleIn: "Sign in with Google",
    googleUp: "Sign up with Google",
    none: "Don’t have an account?",
  },
  join: {
    lead: "Only this once. It opens your hospital file.",
    step: "Step",
    of: "of",
    steps: { you: "About you", contact: "Contact", health: "Your health", cover: "Payment", check: "Check" } as Record<JoinStep, string>,
    optional: "optional",
    next: "Next",
    back: "Back",
    edit: "Edit",
    finish: "Open my file",
    pick: "Choose",
    name: "Full name",
    nameHint: "As on your ID.",
    birth: "Date of birth",
    gender: "Gender",
    genders: { f: "Female", m: "Male" } as Record<Gender, string>,
    idNo: "ID or passport number",
    file: "Hospital file number",
    fileHint: "If you have been here before.",
    phone: "Mobile number",
    city: "Town or area",
    ec: "In an emergency, we call",
    ecName: "Their name",
    ecRel: "Who they are to you",
    rels: { spouse: "Husband or wife", parent: "Parent", child: "Son or daughter", sibling: "Brother or sister", other: "Someone else" } as Record<Rel, string>,
    ecPhone: "Their mobile number",
    blood: "Blood type",
    unknown: "I don't know",
    allergy: "Any allergies?",
    no: "No",
    yes: "Yes",
    allergies: "What are you allergic to?",
    conditions: "Do you have any of these?",
    conds: {
      none: "None",
      diabetes: "Diabetes",
      pressure: "High blood pressure",
      heart: "Heart disease",
      asthma: "Asthma",
      kidney: "Kidney disease",
      other: "Something else",
    } as Record<Cond, string>,
    condText: "What is it?",
    meds: "Medicines you take",
    medsHint: "Leave empty if none.",
    payer: "Who pays for your care?",
    payers: { nssf: "Social security (NSSF)", private: "Private insurance", fund: "Another public fund", self: "I pay myself" } as Record<Payer, string>,
    insurer: "Insurance company",
    policy: "Membership number",
    demo: "Preview: your details stay in this browser tab and are not sent to the hospital.",
    bad: {
      name: "Enter your full name.",
      birth: "Enter your date of birth.",
      gender: "Choose one.",
      idNo: "Enter the number on your ID or passport.",
      phone: "Enter a full mobile number, like 03 123 456.",
      city: "Enter your town or area.",
      ecName: "Enter their name.",
      ecRel: "Choose one.",
      ecPhone: "Enter a full mobile number, like 03 123 456.",
      blood: "Choose one. “I don't know” is fine.",
      allergy: "Choose yes or no.",
      allergies: "Write what you are allergic to.",
      conditions: "Choose at least one, or “None”.",
      condText: "Write what it is.",
      payer: "Choose one.",
      insurer: "Enter the insurance company.",
      policy: "Enter your membership number.",
    },
  },
  inside: {
    label: "Inside the portal",
    lines: ["One file,", "four places."],
    lead: "Try it. Everything here is sample data.",
    results: {
      view: "Type of result",
      labs: "Lab reports",
      scans: "Scans",
      readings: readings(["Haemoglobin", "Fasting glucose", "Vitamin D"]),
      ok: "In range",
      highWord: "A little high",
      lowWord: "A little low",
      normal: "Normal",
      ready: "Ready",
      scanList: [
        { name: "Knee MRI", date: "12 Sep 2026" },
        { name: "Chest X-ray", date: "20 Mar 2026" },
      ],
    },
    settings: {
      sms: "Text reminders",
      email: "Results by email",
      large: "Larger text",
      language: "Language",
      other: "العربية",
      otherLang: "ar",
    },
  },
  dash: {
    site: "Website",
    crumb: "My file",
    sample: "Sample file",
    fresh: "New patient",
    file: "File",
    noFileNo: "You get your file number at your first visit",
    conditions: "Conditions",
    meds: "Medicines",
    emergency: "Emergency contact",
    nothing: "None",
    noTeam: "The doctors you book will show here.",
    noPlan: "No treatment plan yet.",
    noVisits: "Your visits and results will show here.",
    noDocs: "Your reports will show here.",
    out: "Sign out",
    settings: "Settings",
    book: "Book a visit",
    call: "Call the hospital",
    since: "Patient since 12 March 2019",
    nav: { top: "Overview", sched: "Appointments", hist: "Results", docs: "Documents", book: "Book a visit" } as Record<View, string>,
    viewAll: "View all",
    patient: {
      name: "Rima Khalil",
      initials: "RK",
      file: "File 104 562",
    },
    info: "Basic information",
    infoList: [
      ["user", "Gender", "Female"],
      ["calendar", "Birthday", "14 May 1992"],
      ["phone", "Phone", "+961 3 123 456"],
      ["mail", "Email", "rima.k@example.com"],
      ["droplet", "Blood type", "A+"],
      ["alert", "Allergies", "Penicillin"],
    ] as [IconName, string, string][],
    team: "Care team",
    nextVisit: "Next visit",
    noVisit: "No visit booked",
    bookWith: "Book with",
    schedule: "Appointment schedule",
    kinds: {
      visit: "Consultation",
      lab: "Lab test",
      scan: "Scan",
      therapy: "Therapy",
    } as Record<Kind, string>,
    what: ["Heart check", "Blood test", "Knee check", "Heart ultrasound", "Physiotherapy", "Stomach check"],
    lab: "Laboratory",
    places: {
      visit: "Outpatient clinics, floor 2",
      lab: "Laboratory, ground floor",
      scan: "Imaging, floor 1",
      therapy: "Rehabilitation, floor 3",
    } as Record<Kind, string>,
    plan: "Treatment plan",
    coming: "Coming sessions",
    planName: "Physiotherapy",
    sessions: "sessions",
    of: "of",
    nextSession: "Next session",
    history: "Visit history",
    cols: ["Visit", "Doctor", "Result", "Payment"],
    normal: "Normal",
    follow: "Follow-up",
    paid: "Paid",
    pending: "Pending",
    docs: "Reports & documents",
    files: [
      { name: "Blood test.pdf", size: "240 KB", of: "a2", rows: [] },
      {
        name: "Heart ultrasound.pdf",
        size: "1.2 MB",
        of: "a3",
        rows: [
          ["Heart size", "Normal"],
          ["Pumping strength", "62%"],
          ["Valves", "Normal"],
        ],
      },
      {
        name: "Knee MRI.zip",
        size: "18 MB",
        of: "a0",
        rows: [
          ["Images", "24"],
          ["Ligaments", "Healing"],
          ["Fracture", "None"],
        ],
      },
      {
        name: "Consent form.pdf",
        size: "96 KB",
        of: null,
        rows: [
          ["Form", "Treatment consent"],
          ["Signed by", "The patient"],
          ["Date", "12 March 2019"],
        ],
      },
    ] as File[],
    download: "Download",
    preview: "Preview",
    issued: "Issued",
    hospital: "Al-Rassoul Al-Aazam Hospital",
    sampleDoc: "Sample document",
    tabs: { up: "Upcoming", past: "Past", gone: "Cancelled" },
    empty: "Nothing here.",
    seeResult: "See result",
    all: "All",
    note: "Doctor's note",
    notes: [
      "Heart rhythm and blood pressure are normal. Check again in a year.",
      "Fasting glucose is a little high. Repeat the test in 3 months.",
      "The knee is healing well. Keep up the physiotherapy.",
      "The heart pumps normally. No change needed.",
      "Good progress. Keep doing the home exercises daily.",
      "No problems found. Eat lighter meals in the evening.",
    ],
    newNote: "Your doctor adds a note after the visit.",
    readings: "Readings",
    range: "Normal",
    openReport: "Open report",
    date: "Date",
    time: "Time",
    place: "Place",
    doctor: "Doctor",
    payment: "Payment",
    price: { visit: 40, lab: 25, scan: 120, therapy: 30 } as Record<Kind, number>,
    pickDoc: "Choose a doctor",
    yourTeam: "Your care team",
    others: "Other doctors",
    pickDay: "Choose a day",
    pickTime: "Choose a time",
    taken: "Taken",
    yours: "Booked",
    summary: "Your visit",
    missing: "Choose a doctor, a day and a time.",
    confirm: "Confirm booking",
    booked: "You're booked.",
    seeAppts: "See my appointments",
    again: "Book another visit",
    noFile: "Preview: the files are not attached yet.",
    none: "Nothing booked.",
    change: "Change time",
    cancel: "Cancel",
    pick: "Pick another time",
    sure: "Cancel this appointment?",
    yes: "Yes, cancel",
    keep: "Keep it",
    moved: "Moved to",
    gone: "Cancelled.",
    cancelled: "Cancelled",
    undo: "Undo",
    back: "Your appointment is back.",
  },
  support: {
    pick: "What do you need help with?",
    topics: {
      first: "My first time",
      code: "No code came",
      number: "I have a new number",
      relative: "For a relative",
    } as Record<Topic, string>,
    steps: {
      first: ["Choose “Create account”", "Confirm your email", "Fill in your details"],
      code: ["Wait one minute", "Look in your spam folder", "Ask for a new code"],
      number: ["Have your ID ready", "Call us", "We update it"],
      relative: ["Get their consent", "Bring both IDs", "We link the files"],
    } as Record<Topic, [string, string, string]>,
    call: "Call 01 456 456",
  },
};

export type PortalDict = typeof en;

const ar: PortalDict = {
  title: "بوابة المريض",
  lead: "نتائجك وزياراتك ومواعيدك، في ملف خاص واحد.",
  login: {
    form: "تسجيل الدخول",
    code: "الرمز من 6 أرقام",
    badCode: "أدخل الأرقام الستة كلها.",
    enter: "تسجيل الدخول",
    wait: "رمز جديد بعد",
    resend: "أرسل رمزاً جديداً",
    resent: "أُرسل رمز جديد.",
    demo: "معاينة: لا يُرسل أي بريد. اكتب أي 6 أرقام.",
    safe: "لا نطلب الرمز منك عبر الهاتف أبداً.",
    help: "تحتاج مساعدة؟",
    make: "إنشاء حساب",
    email: "البريد الإلكتروني",
    pass: "كلمة المرور",
    show: "إظهار كلمة المرور",
    hide: "إخفاء كلمة المرور",
    forgot: "نسيت كلمة المرور؟",
    agree: "أوافق على أن يحفظ المستشفى ملفي الصحي.",
    sentEmail: "أُرسل إلى",
    confirm: "تأكيد البريد الإلكتروني",
    reset: "إعادة تعيين كلمة المرور",
    resetGo: "أرسل لي رابطاً",
    resetDone: "إن كان لهذا البريد حساب، فالرابط في طريقه إليك. معاينة: لا يُرسل أي بريد.",
    badEmail: "أدخل البريد كاملاً، مثل ‎name@example.com‎.",
    badPass: "أدخل كلمة المرور.",
    badNew: "يجب أن تستوفي كلمة المرور الشروط الثلاثة.",
    rules: ["8 أحرف على الأقل", "رقم أو رمز", "أحرف إنكليزية صغيرة وكبيرة"],
    met: "مستوفى",
    again: "كلمة المرور مرة ثانية",
    badAgain: "كلمتا المرور غير متطابقتين.",
    have: "لديك حساب؟",
    site: "العودة إلى الموقع",
    leadUp: "نحو 3 دقائق.",
    leadReset: "نرسل رابطاً إلى بريدك.",
    badAgree: "ضع علامة هنا للمتابعة.",
    welcome: "أهلاً بعودتك",
    leadIn: "أدخل بياناتك من فضلك.",
    keep: "تذكّرني 30 يوماً",
    googleIn: "الدخول عبر Google",
    googleUp: "التسجيل عبر Google",
    none: "ليس لديك حساب؟",
  },
  join: {
    lead: "مرة واحدة فقط، ليُفتح ملفك في المستشفى.",
    step: "الخطوة",
    of: "من",
    steps: { you: "بياناتك", contact: "التواصل", health: "صحتك", cover: "الدفع", check: "المراجعة" },
    optional: "اختياري",
    next: "التالي",
    back: "رجوع",
    edit: "تعديل",
    finish: "افتح ملفي",
    pick: "اختر",
    name: "الاسم الكامل",
    nameHint: "كما في الهوية.",
    birth: "تاريخ الميلاد",
    gender: "الجنس",
    genders: { f: "أنثى", m: "ذكر" },
    idNo: "رقم الهوية أو جواز السفر",
    file: "رقم ملف المستشفى",
    fileHint: "إن سبق أن زرتنا.",
    phone: "رقم الهاتف المحمول",
    city: "البلدة أو المنطقة",
    ec: "في الطوارئ، نتصل بـ",
    ecName: "الاسم",
    ecRel: "صلة القرابة",
    rels: { spouse: "الزوج أو الزوجة", parent: "الأب أو الأم", child: "الابن أو الابنة", sibling: "الأخ أو الأخت", other: "شخص آخر" },
    ecPhone: "رقم الهاتف",
    blood: "فصيلة الدم",
    unknown: "لا أعرف",
    allergy: "هل لديك حساسية؟",
    no: "لا",
    yes: "نعم",
    allergies: "ما الذي يسبّب لك الحساسية؟",
    conditions: "هل لديك أي مما يلي؟",
    conds: { none: "لا شيء", diabetes: "السكري", pressure: "ارتفاع ضغط الدم", heart: "مرض في القلب", asthma: "الربو", kidney: "مرض في الكلى", other: "شيء آخر" },
    condText: "ما هو؟",
    meds: "الأدوية التي تأخذها",
    medsHint: "اتركه فارغاً إن لم يوجد.",
    payer: "من يغطّي كلفة علاجك؟",
    payers: { nssf: "الضمان الاجتماعي", private: "تأمين خاص", fund: "صندوق رسمي آخر", self: "أدفع بنفسي" },
    insurer: "شركة التأمين",
    policy: "رقم الانتساب",
    demo: "معاينة: تبقى بياناتك في هذه الصفحة من المتصفح ولا تُرسل إلى المستشفى.",
    bad: {
      name: "أدخل اسمك الكامل.",
      birth: "أدخل تاريخ ميلادك.",
      gender: "اختر واحداً.",
      idNo: "أدخل رقم الهوية أو جواز السفر.",
      phone: "أدخل رقم الهاتف كاملاً، مثل ‎03 123 456‎.",
      city: "أدخل البلدة أو المنطقة.",
      ecName: "أدخل الاسم.",
      ecRel: "اختر واحداً.",
      ecPhone: "أدخل رقم الهاتف كاملاً، مثل ‎03 123 456‎.",
      blood: "اختر واحداً. «لا أعرف» جواب مقبول.",
      allergy: "اختر نعم أو لا.",
      allergies: "اكتب ما يسبّب لك الحساسية.",
      conditions: "اختر واحداً على الأقل، أو «لا شيء».",
      condText: "اكتب ما هو.",
      payer: "اختر واحداً.",
      insurer: "أدخل اسم شركة التأمين.",
      policy: "أدخل رقم الانتساب.",
    },
  },
  inside: {
    label: "داخل البوابة",
    lines: ["ملف واحد،", "أربعة أقسام."],
    lead: "جرّبها. كل ما هنا بيانات تجريبية.",
    results: {
      view: "نوع النتيجة",
      labs: "تقارير المختبر",
      scans: "الصور",
      readings: readings(["الهيموغلوبين", "سكر الصيام", "فيتامين د"]),
      ok: "ضمن الطبيعي",
      highWord: "أعلى بقليل",
      lowWord: "أقل بقليل",
      normal: "الطبيعي",
      ready: "جاهزة",
      scanList: [
        { name: "رنين مغناطيسي للركبة", date: "12 أيلول 2026" },
        { name: "صورة أشعة للصدر", date: "20 آذار 2026" },
      ],
    },
    settings: {
      sms: "تذكير برسالة نصية",
      email: "النتائج بالبريد الإلكتروني",
      large: "نص أكبر",
      language: "اللغة",
      other: "English",
      otherLang: "en",
    },
  },
  dash: {
    site: "الموقع",
    crumb: "ملفي",
    sample: "ملف تجريبي",
    fresh: "ملف جديد",
    file: "ملف",
    noFileNo: "تحصل على رقم ملفك في زيارتك الأولى",
    conditions: "الأمراض",
    meds: "الأدوية",
    emergency: "للطوارئ",
    nothing: "لا يوجد",
    noTeam: "يظهر هنا الأطباء الذين تحجز معهم.",
    noPlan: "لا خطة علاج بعد.",
    noVisits: "تظهر هنا زياراتك ونتائجها.",
    noDocs: "تظهر هنا تقاريرك.",
    out: "تسجيل الخروج",
    settings: "الإعدادات",
    book: "احجز زيارة",
    call: "اتصل بالمستشفى",
    since: "مريضة منذ 12 آذار 2019",
    nav: { top: "نظرة عامة", sched: "المواعيد", hist: "النتائج", docs: "المستندات", book: "احجز زيارة" },
    viewAll: "عرض الكل",
    patient: {
      name: "ريما خليل",
      initials: "ر خ",
      file: "ملف 104 562",
    },
    info: "المعلومات الأساسية",
    infoList: [
      ["user", "الجنس", "أنثى"],
      ["calendar", "تاريخ الميلاد", "14 أيار 1992"],
      ["phone", "الهاتف", "+961 3 123 456"],
      ["mail", "البريد الإلكتروني", "rima.k@example.com"],
      ["droplet", "فصيلة الدم", "A+"],
      ["alert", "الحساسية", "البنسلين"],
    ],
    team: "فريق الرعاية",
    nextVisit: "الزيارة القادمة",
    noVisit: "لا زيارة محجوزة",
    bookWith: "احجز مع",
    schedule: "جدول المواعيد",
    kinds: {
      visit: "استشارة",
      lab: "فحص مخبري",
      scan: "تصوير",
      therapy: "علاج",
    },
    what: ["فحص القلب", "فحص دم", "فحص الركبة", "تصوير القلب بالصدى", "علاج فيزيائي", "فحص المعدة"],
    lab: "المختبر",
    places: {
      visit: "العيادات الخارجية، الطابق 2",
      lab: "المختبر، الطابق الأرضي",
      scan: "التصوير، الطابق 1",
      therapy: "إعادة التأهيل، الطابق 3",
    },
    plan: "خطة العلاج",
    coming: "الجلسات القادمة",
    planName: "العلاج الفيزيائي",
    sessions: "جلسات",
    of: "من",
    nextSession: "الجلسة القادمة",
    history: "سجل الزيارات",
    cols: ["الزيارة", "الطبيب", "النتيجة", "الدفع"],
    normal: "طبيعية",
    follow: "تحتاج متابعة",
    paid: "مدفوع",
    pending: "قيد الدفع",
    docs: "التقارير والمستندات",
    files: [
      { name: "فحص الدم.pdf", size: "240 KB", of: "a2", rows: [] },
      {
        name: "تصوير القلب.pdf",
        size: "1.2 MB",
        of: "a3",
        rows: [
          ["حجم القلب", "طبيعي"],
          ["قوة الضخ", "62%"],
          ["الصمامات", "طبيعية"],
        ],
      },
      {
        name: "رنين الركبة.zip",
        size: "18 MB",
        of: "a0",
        rows: [
          ["الصور", "24"],
          ["الأربطة", "تتعافى"],
          ["الكسور", "لا يوجد"],
        ],
      },
      {
        name: "الموافقة.pdf",
        size: "96 KB",
        of: null,
        rows: [
          ["النموذج", "الموافقة على العلاج"],
          ["وقّعه", "المريضة"],
          ["التاريخ", "12 آذار 2019"],
        ],
      },
    ],
    download: "تنزيل",
    preview: "معاينة",
    issued: "تاريخ الإصدار",
    hospital: "مستشفى الرسول الأعظم",
    sampleDoc: "مستند تجريبي",
    tabs: { up: "القادمة", past: "السابقة", gone: "الملغاة" },
    empty: "لا شيء هنا.",
    seeResult: "عرض النتيجة",
    all: "الكل",
    note: "ملاحظة الطبيب",
    notes: [
      "نبض القلب وضغط الدم طبيعيان. فحص جديد بعد سنة.",
      "سكر الصيام مرتفع قليلاً. أعيدي الفحص بعد 3 أشهر.",
      "الركبة تتعافى جيداً. تابعي العلاج الفيزيائي.",
      "القلب يضخ بشكل طبيعي. لا حاجة لأي تغيير.",
      "تقدّم جيد. تابعي التمارين المنزلية يومياً.",
      "لا مشاكل. يُفضّل عشاء خفيف.",
    ],
    newNote: "يضيف الطبيب ملاحظته بعد الزيارة.",
    readings: "القراءات",
    range: "الطبيعي",
    openReport: "فتح التقرير",
    date: "التاريخ",
    time: "الوقت",
    place: "المكان",
    doctor: "الطبيب",
    payment: "الدفع",
    price: { visit: 40, lab: 25, scan: 120, therapy: 30 },
    pickDoc: "اختر الطبيب",
    yourTeam: "فريق الرعاية",
    others: "أطباء آخرون",
    pickDay: "اختر اليوم",
    pickTime: "اختر الوقت",
    taken: "محجوز",
    yours: "موعدك",
    summary: "زيارتك",
    missing: "اختر الطبيب واليوم والوقت.",
    confirm: "تأكيد الحجز",
    booked: "تم الحجز.",
    seeAppts: "عرض مواعيدي",
    again: "احجز زيارة أخرى",
    noFile: "معاينة: الملفات غير مرفقة بعد.",
    none: "لا مواعيد.",
    change: "تغيير الوقت",
    cancel: "إلغاء",
    pick: "اختر وقتاً آخر",
    sure: "إلغاء هذا الموعد؟",
    yes: "نعم، ألغه",
    keep: "إبقاؤه",
    moved: "نُقل إلى",
    gone: "أُلغي الموعد.",
    cancelled: "ملغى",
    undo: "تراجع",
    back: "عاد موعدك.",
  },
  support: {
    pick: "بماذا نساعدك؟",
    topics: {
      first: "أول مرة",
      code: "لم يصل الرمز",
      number: "لديّ رقم جديد",
      relative: "لأحد الأقارب",
    },
    steps: {
      first: ["اختر «إنشاء حساب»", "أكّد بريدك الإلكتروني", "املأ بياناتك"],
      code: ["انتظر دقيقة", "انظر في البريد غير المرغوب", "اطلب رمزاً جديداً"],
      number: ["جهّز هويتك", "اتصل بنا", "نحدّث الرقم"],
      relative: ["خذ موافقته", "أحضر الهويتين", "نربط الملفين"],
    },
    call: "اتصل ‎01 456 456‎",
  },
};

export const portalDictionaries: Record<Locale, PortalDict> = { en, ar };
