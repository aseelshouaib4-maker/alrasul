/**
 * All homepage copy, in English and Arabic.
 * NOTE: figures, dates and achievements below are PLACEHOLDER content for the
 * prototype. Replace with RAH's approved copy before launch.
 * The phone, address and web address come from the brand guide's signature block.
 */

export type Locale = "en" | "ar";

/** Beirut Cardiac Institution (BCI) website. TODO: replace with the real address. */
export const BCI_URL = "#";
/** The patient portal (results, reports). TODO: replace with the real address. */
export const PORTAL_URL = "#";

/**
 * The About us page is hidden from visitors while the client reviews the
 * homepage. While false, every About link is a placeholder ("#") and /about
 * answers "not found". To preview it on your own machine, put
 * NEXT_PUBLIC_SHOW_ABOUT=true in .env.local (never committed) and restart the
 * dev server. To publish it, set this to true.
 */
export const SHOW_ABOUT = process.env.NEXT_PUBLIC_SHOW_ABOUT === "true";
const about = (path: string) => (SHOW_ABOUT ? path : "#");

/**
 * The Departments page, hidden the same way until the client has seen it:
 * preview it with NEXT_PUBLIC_SHOW_DEPARTMENTS=true in .env.local. While it is
 * hidden, its links keep pointing at the homepage's services.
 */
export const SHOW_DEPARTMENTS = process.env.NEXT_PUBLIC_SHOW_DEPARTMENTS === "true";
const dep = (path: string, hidden = "#services") => (SHOW_DEPARTMENTS ? path : hidden);

/**
 * The Media pages (overview, News, Scientific articles, Videos, Podcasts),
 * hidden the same way: preview them with NEXT_PUBLIC_SHOW_MEDIA=true in
 * .env.local. While hidden, Media links keep pointing at the homepage's news.
 */
export const SHOW_MEDIA = process.env.NEXT_PUBLIC_SHOW_MEDIA === "true";
const media = (path: string, hidden = "#news") => (SHOW_MEDIA ? path : hidden);

/**
 * The Achievements page, hidden the same way: preview it with
 * NEXT_PUBLIC_SHOW_ACHIEVEMENTS=true in .env.local. While hidden, its links
 * keep pointing at the homepage's achievements.
 */
export const SHOW_ACHIEVEMENTS = process.env.NEXT_PUBLIC_SHOW_ACHIEVEMENTS === "true";
const ach = (path: string) => (SHOW_ACHIEVEMENTS ? path : "#achievements");

/**
 * The Contact and Careers pages, hidden the same way: preview them with
 * NEXT_PUBLIC_SHOW_CONTACT=true and NEXT_PUBLIC_SHOW_CAREERS=true in
 * .env.local. While hidden, Contact links keep pointing at the homepage's
 * contact section and Careers stays a link still to be made.
 */
export const SHOW_CONTACT = process.env.NEXT_PUBLIC_SHOW_CONTACT === "true";
export const SHOW_CAREERS = process.env.NEXT_PUBLIC_SHOW_CAREERS === "true";
const con = SHOW_CONTACT ? "/contact" : "#contact";
const car = SHOW_CAREERS ? "/careers" : "#";

/**
 * The Patient portal page, hidden the same way: preview it with
 * NEXT_PUBLIC_SHOW_PORTAL=true in .env.local. While hidden, its links are
 * still to be made. Logging in is a preview: nothing is sent or checked.
 */
export const SHOW_PORTAL = process.env.NEXT_PUBLIC_SHOW_PORTAL === "true";
const por = SHOW_PORTAL ? "/portal" : "#";

/**
 * Each doctor's own page (there is no list page; Departments has Find a doctor), hidden the same way: preview it with
 * NEXT_PUBLIC_SHOW_DOCTORS=true in .env.local. Its doctors are placeholders.
 */
export const SHOW_DOCTORS = process.env.NEXT_PUBLIC_SHOW_DOCTORS === "true";

/**
 * Made-up years, achievements, languages and clinic days on the doctors' cards
 * and pages, so the layout can be judged. They show while developing. The
 * doctors are real people, so on the live site they stay out unless a review
 * copy is built with NEXT_PUBLIC_SHOW_SAMPLES=true.
 */
export const SHOW_SAMPLES = process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_SHOW_SAMPLES === "true";

const LANGUAGES: { code: Locale; label: string }[] = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
];

const en = {
  name: "Al-Rassoul Al-Aazam Hospital",
  short: "RAH",
  logo: ["Al-Rassoul Al-Aazam", "Hospital"],
  preloader: ["Al-Rassoul", "Al-Aazam Hospital"],
  common: { backTop: "Back to top" },
  nav: {
    menu: "Menu",
    close: "Close",
    book: "Book now",
    search: "Search",
    searchTitle: "Find a doctor or service",
    searchQuick: ["Find a doctor", "All departments", "Test results", "Visiting hours"],
    language: "Language",
    languages: LANGUAGES,
    bci: "Beirut Cardiac Institution",
    bciTitle: "Beirut Cardiac Institution website (opens in a new tab)",
    items: [
      { label: "Home", href: "#top", children: [] },
      {
        label: "About",
        href: about("/about"),
        children: [
          { label: "Who we are", href: about("/about#who") },
          { label: "Mission & vision", href: about("/about#mission") },
          { label: "RAH in numbers", href: about("/about#numbers") },
          { label: "Heart Center", href: about("/about#heart-center") },
          { label: "Recognitions", href: about("/about#recognitions") },
          { label: "Quality & patient safety", href: about("/about#quality") },
        ],
      },
      {
        label: "Departments",
        href: dep("/departments"),
        children: [
          { label: "Emergency", href: dep("/departments/emergency") },
          { label: "Heart Center", href: "#heart" },
          { label: "Maternity", href: dep("/departments/obstetrics") },
          { label: "Diagnostics", href: dep("/departments/diagnostics") },
          { label: "Surgery", href: dep("/departments/operations") },
          { label: "Find a doctor", href: dep("/departments#find-doctor", "#") },
        ],
      },
      ...(SHOW_ACHIEVEMENTS
        ? [
            {
              label: "Achievements",
              href: "/achievements",
              children: [
                { label: "All achievements", href: "/achievements#all" },
                { label: "Statistics", href: "/achievements#statistics" },
                { label: "Recognitions", href: "/achievements#recognitions" },
              ],
            },
          ]
        : []),
      {
        label: "Media",
        href: media("/media"),
        children: [
          { label: "News", href: media("/media/news") },
          { label: "Scientific articles", href: media("/media/articles") },
          { label: "Videos", href: media("/media/videos") },
          { label: "Blogs & leaflets", href: media("/media#leaflets") },
          { label: "Podcasts", href: media("/media/podcasts") },
          { label: "Health topics", href: media("/media#topics") },
        ],
      },
      // None of its pages is built yet: once Contact is out (map, parking, visiting), this item waits for them.
      ...(SHOW_CONTACT
        ? []
        : [
            {
              label: "Patients & visitors",
              href: "#",
              children: [
                { label: "Before your visit", href: "#" },
                { label: "Visiting hours", href: "#" },
                { label: "Insurance & coverage", href: "#" },
                { label: "Directions & parking", href: "#contact" },
                { label: "Patient Portal", href: por },
              ],
            },
          ]),
      ...(SHOW_CAREERS
        ? [
            {
              label: "Careers",
              href: "/careers",
              children: [
                { label: "Available vacancies", href: "/careers#vacancies" },
                { label: "Career form", href: "/careers/apply" },
              ],
            },
          ]
        : []),
      {
        label: "Contact",
        href: con,
        children: SHOW_CONTACT
          ? [
              { label: "Contact info", href: "/contact#info" },
              { label: "Map", href: "/contact#map" },
              { label: "Send a message", href: "/contact#message" },
              { label: "FAQs", href: "/contact#faqs" },
            ]
          : [],
      },
      ...(SHOW_PORTAL ? [{ label: "Patient portal", href: por, children: [] }] : []),
    ],
  },
  hero: {
    text: "Over 30 specialties, a 24-hour emergency department and a dedicated Heart Center. Choose a department and a day, and we'll call you to confirm the time.",
    slidesLabel: "Highlights",
    slides: [
      { title: ["Specialist care,", "close to home."], text: "Over 30 specialties and a 24-hour emergency department, in one place.", alt: "The hospital building", cta: { label: "Explore our services", href: "#services" } },
      { title: ["Emergency care,", "day and night."], text: "Our emergency team is on site around the clock, every day of the year.", alt: "The emergency team at work", cta: { label: "Emergency contacts", href: "#contact" } },
      { title: ["The Heart Center,", "under one roof."], text: "Diagnosis, catheterization, surgery and rehabilitation with one cardiac team.", alt: "A surgical team in theatre", cta: { label: "Discover the Heart Center", href: "#heart" } },
    ],
    booking: {
      title: "Book an appointment",
      sub: "We'll call you within one working day to confirm.",
      department: "Department",
      doctor: "Doctor",
      anyDoctor: "Any available doctor",
      departmentPh: "Select",
      doctorPh: "Any doctor",
      searchDept: "Search departments",
      searchDoctor: "Search doctors",
      noResults: "No matches",
      datePh: "Pick a day",
      prevMonth: "Previous month",
      nextMonth: "Next month",
      deptRequired: "Please choose a department.",
      dateRequired: "Please choose a day.",
      date: "Date",
      phone: "Phone",
      phonePh: "Your mobile number",
      submit: "Book now",
      note: "Your details are only used to arrange this visit.",
      sent: "Thank you. We've received your request and will call you shortly.",
      again: "Book another",
    },
  },
  services: {
    eyebrow: "Featured services",
    lines: ["The care we are", "known for."],
    intro: "Specialist teams working side by side, from the first consultation to recovery.",
    items: [
      { name: "Emergency", tag: "Open 24/7", text: "A round-the-clock emergency department with rapid triage and on-call specialists." },
      { name: "Cardiology", tag: "Heart Center", text: "Diagnosis, intervention and rehabilitation, led by our dedicated Heart Center." },
      { name: "Maternity", tag: "Women & children", text: "Prenatal care, delivery suites and neonatal support at every stage." },
      { name: "Diagnostics", tag: "Imaging · Lab", text: "Imaging and laboratory services, with results shared securely online." },
      { name: "Surgery", tag: "Day & inpatient", text: "General and specialized surgery in modern operating theatres." },
    ],
  },
  finder: {
    eyebrow: "Find care",
    lines: ["Find the right doctor", "or department."],
    text: "Over 30 specialties and more than 120 doctors, in one directory.",
    cta: "Browse departments",
    link: "Find a doctor",
  },
  why: {
    eyebrow: "Why RAH",
    lead: "Why",
    brand: "RAH",
    lines: ["Four reasons", "families choose us."],
    reasons: [
      { value: 120, prefix: "", suffix: "+", label: "consultant physicians" },
      { value: 24, prefix: "", suffix: "/7", label: "imaging & laboratory" },
      { value: 98, prefix: "", suffix: "%", label: "patient satisfaction" },
      { value: 30, prefix: "", suffix: "+", label: "medical specialties" },
    ],
  },
  heart: {
    eyebrow: "Heart Center",
    title: ["Heart", "Center"],
    lines: ["A center devoted", "to every heartbeat."],
    text: "From prevention and diagnosis to catheterization, surgery and rehabilitation, our cardiac team follows each patient through the full journey.",
    per: "a year",
    stats: [
      { value: 4800, label: "Cardiac catheterizations", lines: ["Answers from inside", "the heart."], text: "Our catheterization lab diagnoses and treats narrowed arteries through a small puncture, day and night, often without the need for open surgery." },
      { value: 1200, label: "Open-heart surgeries", lines: ["Surgery, when the heart", "needs more."], text: "Bypass, valve repair and valve replacement, performed by experienced cardiac surgeons and followed closely in our dedicated cardiac intensive care." },
      { value: 6500, label: "Cardiac rehabilitation sessions", lines: ["Back to life,", "one beat at a time."], text: "After a procedure, supervised exercise, nutrition and guidance help each patient regain strength and confidence at their own pace." },
      { value: 12000, label: "Preventive cardiology visits", lines: ["Care that starts", "before the symptoms."], text: "Check-ups, screening and long-term follow-up find heart disease early, when it is simplest to treat." },
    ],
    cta: "Visit site",
    spike: "Show",
  },
  achievements: {
    eyebrow: "Latest achievements",
    lines: ["Recognized for", "the care we give."],
    all: "All achievements",
    certAlt: "Certificate",
    items: [
      { year: "2026", title: "Patient safety accreditation" },
      { year: "2026", title: "First minimally invasive valve procedure" },
      { year: "2025", title: "Nursing excellence award" },
      { year: "2025", title: "Emergency triage study" },
    ],
  },
  news: {
    eyebrow: "Latest news",
    lines: ["From our", "newsroom."],
    more: "Read more",
    items: [
      { tag: "News", date: "12 Nov 2026", title: "Heart Center opens a new cardiac rehabilitation unit" },
      { tag: "Article", date: "4 Nov 2026", title: "When to go to the emergency room" },
      { tag: "Podcast", date: "28 Oct 2026", title: "Episode 12: Sleep and heart health" },
      { tag: "Video", date: "15 Oct 2026", title: "Inside our neonatal intensive care unit" },
    ],
  },
  palette: {
    label: "Site colours",
    guide: "Brand guide",
    alt: "Teal & green",
  },
  portal: {
    eyebrow: "Patient portal",
    lines: ["Your results,", "ready when you are."],
    text: "Lab results, imaging reports and visit summaries appear in your patient portal as soon as your doctor releases them. No calls, no waiting at the desk.",
    cta: "Open the patient portal",
    note: "Sign in with the mobile number you gave at registration.",
    items: [
      { icon: "flask", name: "Lab results", text: "Blood tests and other lab work, with your reference ranges." },
      { icon: "scan", name: "Imaging reports", text: "X-ray, CT, MRI and ultrasound reports from our radiologists." },
      { icon: "file", name: "Visit summaries", text: "Your doctor's notes, prescriptions and next steps." },
    ],
  },
  contact: {
    eyebrow: "Contact us",
    lines: ["Get in touch."],
    sub: "Call, write or visit. We reply within one working day.",
    phoneLabel: "Phone",
    phone: "01 456 456",
    phoneHref: "+9611456456",
    emergency: "Emergency",
    emergencyNote: "Open 24 hours, every day",
    visit: "Address",
    address: "Airport Road, Beirut, Lebanon",
    directions: "Get directions",
    form: {
      title: "Send a message",
      name: "Full name",
      phone: "Phone",
      email: "Email address",
      message: "How can we help?",
      send: "Send message",
      sent: "Thank you. Your message has been sent.",
      again: "Send another",
    },
  },
  footer: {
    groups: [
      { title: "Hospital", links: [{ label: "About us", href: about("/about") }, { label: "Achievements", href: ach("/achievements") }, { label: "Departments", href: dep("/departments") }, { label: "Careers", href: car }, { label: "Contact us", href: con }] },
      { title: "Patients", links: [{ label: "Patient & Visitor Guide", href: "#" }, { label: "Find a doctor", href: dep("/departments#find-doctor", "#") }, { label: "Request appointment", href: "#book" }, { label: "Insurance & coverage", href: "#" }] },
      { title: "Media", links: [{ label: "News", href: media("/media/news") }, { label: "Scientific articles", href: media("/media/articles", "#") }, { label: "Videos", href: media("/media/videos", "#") }, { label: "Podcasts", href: media("/media/podcasts", "#") }] },
      { title: "Portals", links: [{ label: "Patient Portal", href: por }, { label: "Doctor Portal", href: "#" }, { label: "Devices", href: "#" }] },
    ],
    site: "www.alrassoul.org",
    phone: "01 456 456",
    rights: "© 2026 Al-Rassoul Al-Aazam Hospital. All rights reserved.",
  },
};

export type Dict = typeof en;

const ar: Dict = {
  name: "مستشفى الرسول الأعظم",
  short: "RAH",
  logo: ["مستشفى", "الرسول الأعظم"],
  preloader: ["مستشفى", "الرسول الأعظم"],
  common: { backTop: "العودة إلى الأعلى" },
  nav: {
    menu: "القائمة",
    close: "إغلاق",
    book: "احجز الآن",
    search: "بحث",
    searchTitle: "ابحث عن طبيب أو خدمة",
    searchQuick: ["ابحث عن طبيب", "جميع الأقسام", "نتائج الفحوصات", "مواعيد الزيارة"],
    language: "اللغة",
    languages: LANGUAGES,
    bci: "مركز بيروت للقلب",
    bciTitle: "موقع مركز بيروت للقلب (يفتح في نافذة جديدة)",
    items: [
      { label: "الرئيسية", href: "#top", children: [] },
      {
        label: "عن المستشفى",
        href: about("/about"),
        children: [
          { label: "من نحن", href: about("/about#who") },
          { label: "الرسالة والرؤية", href: about("/about#mission") },
          { label: "الرسول الأعظم بالأرقام", href: about("/about#numbers") },
          { label: "مركز القلب", href: about("/about#heart-center") },
          { label: "التقديرات والشهادات", href: about("/about#recognitions") },
          { label: "الجودة وسلامة المرضى", href: about("/about#quality") },
        ],
      },
      {
        label: "الأقسام الطبية",
        href: dep("/departments"),
        children: [
          { label: "الطوارئ", href: dep("/departments/emergency") },
          { label: "مركز القلب", href: "#heart" },
          { label: "الأمومة", href: dep("/departments/obstetrics") },
          { label: "التشخيص", href: dep("/departments/diagnostics") },
          { label: "الجراحة", href: dep("/departments/operations") },
          { label: "ابحث عن طبيب", href: dep("/departments#find-doctor", "#") },
        ],
      },
      ...(SHOW_ACHIEVEMENTS
        ? [
            {
              label: "الإنجازات",
              href: "/achievements",
              children: [
                { label: "جميع الإنجازات", href: "/achievements#all" },
                { label: "الإحصاءات", href: "/achievements#statistics" },
                { label: "التقديرات والشهادات", href: "/achievements#recognitions" },
              ],
            },
          ]
        : []),
      {
        label: "المركز الإعلامي",
        href: media("/media"),
        children: [
          { label: "الأخبار", href: media("/media/news") },
          { label: "المقالات العلمية", href: media("/media/articles") },
          { label: "الفيديو", href: media("/media/videos") },
          { label: "المدونة والمنشورات", href: media("/media#leaflets") },
          { label: "البودكاست", href: media("/media/podcasts") },
          { label: "مواضيع صحية", href: media("/media#topics") },
        ],
      },
      // None of its pages is built yet: once Contact is out (map, parking, visiting), this item waits for them.
      ...(SHOW_CONTACT
        ? []
        : [
            {
              label: "المرضى والزوار",
              href: "#",
              children: [
                { label: "قبل زيارتك", href: "#" },
                { label: "مواعيد الزيارة", href: "#" },
                { label: "التأمين والتغطية", href: "#" },
                { label: "الاتجاهات والمواقف", href: "#contact" },
                { label: "بوابة المرضى", href: por },
              ],
            },
          ]),
      ...(SHOW_CAREERS
        ? [
            {
              label: "الوظائف",
              href: "/careers",
              children: [
                { label: "الوظائف المتاحة", href: "/careers#vacancies" },
                { label: "طلب توظيف", href: "/careers/apply" },
              ],
            },
          ]
        : []),
      {
        label: "تواصل معنا",
        href: con,
        children: SHOW_CONTACT
          ? [
              { label: "معلومات التواصل", href: "/contact#info" },
              { label: "الخريطة", href: "/contact#map" },
              { label: "أرسلوا رسالة", href: "/contact#message" },
              { label: "الأسئلة الشائعة", href: "/contact#faqs" },
            ]
          : [],
      },
      ...(SHOW_PORTAL ? [{ label: "بوابة المريض", href: por, children: [] }] : []),
    ],
  },
  hero: {
    text: "أكثر من 30 اختصاصًا، وقسم طوارئ يعمل على مدار الساعة، ومركز متخصّص للقلب. اختاروا القسم واليوم المناسب، وسنتصل بكم لتأكيد الموعد.",
    slidesLabel: "أبرز ما لدينا",
    slides: [
      { title: ["رعاية متخصّصة،", "قريبة منكم."], text: "أكثر من 30 اختصاصًا وقسم طوارئ على مدار الساعة، في مكان واحد.", alt: "مبنى المستشفى", cta: { label: "تعرّفوا على خدماتنا", href: "#services" } },
      { title: ["طوارئ", "ليلًا ونهارًا."], text: "فريق الطوارئ حاضر على مدار الساعة، طوال أيام السنة.", alt: "فريق الطوارئ أثناء العمل", cta: { label: "أرقام الطوارئ", href: "#contact" } },
      { title: ["مركز القلب،", "تحت سقف واحد."], text: "التشخيص والقسطرة والجراحة والتأهيل مع فريق قلب واحد.", alt: "فريق جراحي في غرفة العمليات", cta: { label: "اكتشفوا مركز القلب", href: "#heart" } },
    ],
    booking: {
      title: "احجز موعدًا",
      sub: "نتصل بكم خلال يوم عمل واحد لتأكيد الموعد.",
      department: "القسم",
      doctor: "الطبيب",
      anyDoctor: "أي طبيب متاح",
      departmentPh: "اختاروا",
      doctorPh: "أي طبيب",
      searchDept: "ابحثوا عن قسم",
      searchDoctor: "ابحثوا عن طبيب",
      noResults: "لا نتائج",
      datePh: "اختاروا يومًا",
      prevMonth: "الشهر السابق",
      nextMonth: "الشهر التالي",
      deptRequired: "يرجى اختيار القسم.",
      dateRequired: "يرجى اختيار اليوم.",
      date: "التاريخ",
      phone: "الهاتف",
      phonePh: "رقم الهاتف المحمول",
      submit: "احجز الآن",
      note: "نستخدم بياناتكم لترتيب هذه الزيارة فقط.",
      sent: "شكرًا لكم. وصلنا طلبكم وسنتصل بكم قريبًا.",
      again: "حجز موعد آخر",
    },
  },
  services: {
    eyebrow: "الخدمات المميزة",
    lines: ["الرعاية التي", "نُعرف بها."],
    intro: "فرق تخصصية تعمل جنبًا إلى جنب، من الاستشارة الأولى حتى التعافي.",
    items: [
      { name: "الطوارئ", tag: "على مدار الساعة", text: "قسم طوارئ يعمل على مدار الساعة مع فرز سريع وأطباء اختصاصيين مناوبين." },
      { name: "أمراض القلب", tag: "مركز القلب", text: "تشخيص وتدخل وتأهيل بقيادة مركز القلب المتخصص." },
      { name: "الأمومة", tag: "المرأة والطفل", text: "متابعة الحمل وغرف الولادة ورعاية حديثي الولادة في كل مرحلة." },
      { name: "التشخيص", tag: "تصوير · مختبر", text: "خدمات التصوير والمختبر، مع نتائج تصلك بأمان عبر الإنترنت." },
      { name: "الجراحة", tag: "يومية وداخلية", text: "جراحة عامة وتخصصية في غرف عمليات حديثة." },
    ],
  },
  finder: {
    eyebrow: "ابحث عن الرعاية",
    lines: ["اعثروا على الطبيب", "أو القسم المناسب."],
    text: "أكثر من 30 اختصاصًا وأكثر من 120 طبيبًا، في دليل واحد.",
    cta: "تصفّح الأقسام",
    link: "ابحث عن طبيب",
  },
  why: {
    eyebrow: "لماذا مستشفى الرسول الأعظم (ص)",
    lead: "لماذا",
    brand: "مستشفى الرسول الأعظم (ص)",
    lines: ["أربعة أسباب", "تجعل العائلات تختارنا."],
    reasons: [
      { value: 120, prefix: "+", suffix: "", label: "طبيبًا استشاريًا" },
      { value: 24, prefix: "", suffix: "/7", label: "تصوير ومختبر" },
      { value: 98, prefix: "", suffix: "%", label: "رضا المرضى" },
      { value: 30, prefix: "+", suffix: "", label: "اختصاصًا طبيًا" },
    ],
  },
  heart: {
    eyebrow: "مركز القلب",
    title: ["مركز", "القلب"],
    lines: ["مركز مكرّس", "لكل نبضة قلب."],
    text: "من الوقاية والتشخيص إلى القسطرة والجراحة والتأهيل، يرافق فريق القلب كل مريض في رحلته الكاملة.",
    per: "سنويًا",
    stats: [
      { value: 4800, label: "قسطرة قلبية", lines: ["إجابات من داخل", "القلب."], text: "يشخّص مختبر القسطرة لدينا الشرايين الضيّقة ويعالجها عبر ثقب صغير، ليلًا ونهارًا، وغالبًا دون الحاجة إلى جراحة مفتوحة." },
      { value: 1200, label: "عملية قلب مفتوح", lines: ["جراحة، حين يحتاج", "القلب إلى المزيد."], text: "جراحات المجازة وإصلاح الصمامات واستبدالها، يجريها جرّاحو قلب ذوو خبرة، مع متابعة دقيقة في عناية القلب المركّزة." },
      { value: 6500, label: "جلسة تأهيل قلبي", lines: ["عودة إلى الحياة،", "نبضة بعد نبضة."], text: "بعد الإجراء، يساعد التمرين تحت الإشراف والتغذية والإرشاد كل مريض على استعادة قوّته وثقته بوتيرته الخاصة." },
      { value: 12000, label: "زيارة وقائية للقلب", lines: ["رعاية تبدأ", "قبل الأعراض."], text: "الفحوص الدورية والكشف المبكر والمتابعة الطويلة تكشف أمراض القلب مبكرًا، حين يكون علاجها أبسط." },
    ],
    cta: "زيارة الموقع",
    spike: "عرض",
  },
  achievements: {
    eyebrow: "أحدث الإنجازات",
    lines: ["تقدير لرعاية", "نقدّمها كل يوم."],
    all: "جميع الإنجازات",
    certAlt: "شهادة",
    items: [
      { year: "2026", title: "اعتماد سلامة المرضى" },
      { year: "2026", title: "أول إجراء صمام بأقل تدخل جراحي" },
      { year: "2025", title: "جائزة التميز التمريضي" },
      { year: "2025", title: "دراسة الفرز في الطوارئ" },
    ],
  },
  news: {
    eyebrow: "أحدث الأخبار",
    lines: ["من مركزنا", "الإعلامي."],
    more: "اقرأ المزيد",
    items: [
      { tag: "خبر", date: "12 تشرين الثاني 2026", title: "مركز القلب يفتتح وحدة جديدة للتأهيل القلبي" },
      { tag: "مقال", date: "4 تشرين الثاني 2026", title: "متى تذهب إلى الطوارئ؟" },
      { tag: "بودكاست", date: "28 تشرين الأول 2026", title: "الحلقة 12: النوم وصحة القلب" },
      { tag: "فيديو", date: "15 تشرين الأول 2026", title: "جولة داخل وحدة العناية المركزة لحديثي الولادة" },
    ],
  },
  palette: {
    label: "ألوان الموقع",
    guide: "ألوان الدليل",
    alt: "فيروزي وأخضر",
  },
  portal: {
    eyebrow: "بوابة المرضى",
    lines: ["نتائجكم،", "جاهزة متى شئتم."],
    text: "تظهر نتائج المختبر وتقارير التصوير وملخّصات الزيارات في بوابة المرضى فور أن يعتمدها طبيبكم، من دون اتصال أو انتظار عند المكتب.",
    cta: "افتحوا بوابة المرضى",
    note: "سجّلوا الدخول برقم الهاتف الذي قدّمتموه عند التسجيل.",
    items: [
      { icon: "flask", name: "نتائج المختبر", text: "فحوصات الدم وغيرها، مع المعدّلات المرجعية." },
      { icon: "scan", name: "تقارير التصوير", text: "تقارير الأشعة والطبقي والرنين والصوتي من أطباء الأشعة." },
      { icon: "file", name: "ملخّصات الزيارات", text: "ملاحظات طبيبكم والوصفات والخطوات التالية." },
    ],
  },
  contact: {
    eyebrow: "اتصل بنا",
    lines: ["تواصلوا معنا."],
    sub: "اتصلوا أو راسلونا أو زورونا. نردّ خلال يوم عمل واحد.",
    phoneLabel: "الهاتف",
    phone: "01 456 456",
    phoneHref: "+9611456456",
    emergency: "الطوارئ",
    emergencyNote: "على مدار الساعة، كل يوم",
    visit: "العنوان",
    address: "طريق المطار، بيروت، لبنان",
    directions: "احصل على الاتجاهات",
    form: {
      title: "أرسلوا رسالة",
      name: "الاسم الكامل",
      phone: "الهاتف",
      email: "البريد الإلكتروني",
      message: "كيف يمكننا مساعدتكم؟",
      send: "إرسال الرسالة",
      sent: "شكرًا لكم. تم إرسال رسالتكم.",
      again: "إرسال رسالة أخرى",
    },
  },
  footer: {
    groups: [
      { title: "المستشفى", links: [{ label: "من نحن", href: about("/about") }, { label: "الإنجازات", href: ach("/achievements") }, { label: "الأقسام", href: dep("/departments") }, { label: "الوظائف", href: car }, { label: "تواصل معنا", href: con }] },
      { title: "المرضى", links: [{ label: "دليل المرضى والزوار", href: "#" }, { label: "ابحث عن طبيب", href: dep("/departments#find-doctor", "#") }, { label: "طلب موعد", href: "#book" }, { label: "التأمين والتغطية", href: "#" }] },
      { title: "الإعلام", links: [{ label: "الأخبار", href: media("/media/news") }, { label: "المقالات العلمية", href: media("/media/articles", "#") }, { label: "الفيديو", href: media("/media/videos", "#") }, { label: "البودكاست", href: media("/media/podcasts", "#") }] },
      { title: "البوابات", links: [{ label: "بوابة المرضى", href: por }, { label: "بوابة الأطباء", href: "#" }, { label: "الأجهزة", href: "#" }] },
    ],
    site: "www.alrassoul.org",
    phone: "01 456 456",
    rights: "© 2026 مستشفى الرسول الأعظم. جميع الحقوق محفوظة.",
  },
};

export const dictionaries: Record<Locale, Dict> = { en, ar };
export const isLocale = (v: string): v is Locale => v === "en" || v === "ar";

/**
 * Turns a link from the copy into a real address. Page links ("/about") get
 * the locale; homepage anchors ("#news") stay anchors on the homepage and point
 * back to it from any other page. A bare "#" is a link still to be made.
 */
export function siteHref(href: string, locale: Locale, home: boolean) {
  if (href.startsWith("/")) return `/${locale}${href}`;
  if (href === "#" || home) return href;
  return href === "#top" ? `/${locale}` : `/${locale}${href}`;
}
