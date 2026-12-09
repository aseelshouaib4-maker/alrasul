/**
 * About us: the six chapters from the signed site map (General info, Mission /
 * Vision, RAH in Numbers, Heart Center Brief, Recognitions, Quality & Patient
 * Safety), in English and Arabic.
 *
 * NOTE: every figure, quote, year and recognition below is PLACEHOLDER copy for
 * the prototype. Replace with RAH's approved content before launch. The six
 * patient safety goals follow the international patient safety goals that
 * hospital accreditation is built on.
 */
import type { Locale } from "./content";

export type ChapterSlug = "" | "mission-vision" | "in-numbers" | "heart-center" | "recognitions" | "quality-safety";

/** Chapter order; "" is the About landing (General info). */
export const CHAPTERS: ChapterSlug[] = ["", "mission-vision", "in-numbers", "heart-center", "recognitions", "quality-safety"];
export const SUBPAGES = CHAPTERS.filter((c): c is Exclude<ChapterSlug, ""> => c !== "");

export const chapterHref = (locale: Locale, slug: ChapterSlug) => `/${locale}/about${slug ? `/${slug}` : ""}`;

const en = {
  common: {
    home: "Home",
    about: "About us",
    breadcrumb: "Breadcrumb",
    hover: "Hover to read",
    tap: "Tap to read",
    newTab: "(opens in a new tab)",
    close: "Close",
    view: "View certificate",
  },
  chapters: [
    { title: "Who we are", blurb: "A general hospital in Beirut, with over 30 specialties under one roof." },
    { title: "Mission & vision", blurb: "Why we are here, where we are heading and the values we work by." },
    { title: "RAH in numbers", blurb: "A year of care at RAH, counted." },
    { title: "Heart Center", blurb: "One cardiac team, from prevention to rehabilitation." },
    { title: "Recognitions", blurb: "Accreditations and awards earned by our teams." },
    { title: "Quality & patient safety", blurb: "How we keep every patient safe, every day." },
  ],

  overview: {
    title: ["A hospital", "built around people."],
    lead: "A general hospital in Beirut, caring for families from the city and from across Lebanon.",
    brief: {
      eyebrow: "In brief",
      text: "Al-Rassoul Al-Aazam Hospital is a general hospital on Airport Road in Beirut. Over 30 specialties, a 24-hour emergency department and a dedicated Heart Center work side by side, so families find the care they need in one place, close to home.",
    },
    story: {
      eyebrow: "Who we are",
      lines: ["One hospital,", "many specialties."],
      text: [
        "Patients come to us for a first consultation, a scan, an operation or an emergency at three in the morning. Whatever brings them, they meet teams who know each other and work as one.",
        "Our doctors, nurses and staff share records, rounds and decisions, so care carries on smoothly from one department to the next.",
      ],
      cardTitle: "Airport Road, Beirut",
      cardText: "Emergency open 24 hours, every day",
    },
    message: {
      eyebrow: "A word from our director",
      quote: "A hospital is measured by how it treats people on their most difficult day. That is the standard we hold ourselves to, in every department.",
      name: "The Director General",
      role: "Al-Rassoul Al-Aazam Hospital",
      alt: "Portrait of the hospital's director",
    },
  },

  mission: {
    title: ["Why we are here,", "and where we're going."],
    lead: "Our mission and vision guide every decision, from the way we plan a new unit to the way we greet a patient at the door.",
    statements: [
      {
        eyebrow: "Our mission",
        text: "To provide safe, high-quality and compassionate care to every patient, close to home, through teams who never stop learning.",
      },
      {
        eyebrow: "Our vision",
        text: "To be the hospital families in Lebanon trust first, known for the quality of its care and the way it treats people.",
      },
    ],
    values: {
      eyebrow: "Our values",
      lines: ["Five values", "we work by."],
      items: [
        { name: "Compassion", text: "We treat every patient as we would want our own family to be treated." },
        { name: "Respect", text: "Every person's dignity, privacy and beliefs are protected." },
        { name: "Excellence", text: "We measure our results and keep raising the standard." },
        { name: "Integrity", text: "We are honest with patients, with families and with each other." },
        { name: "Teamwork", text: "Departments work as one team around the patient." },
      ],
    },
  },

  numbers: {
    title: ["A year of care,", "counted."],
    lead: "Behind every figure is a patient, a family and a team. These are the figures from our last full year.",
    glance: {
      eyebrow: "At a glance",
      lines: ["The hospital", "in six figures."],
      items: [
        { value: 30, prefix: "", suffix: "+", label: "medical specialties" },
        { value: 120, prefix: "", suffix: "+", label: "consultant physicians" },
        { value: 350, prefix: "", suffix: "", label: "inpatient beds" },
        { value: 12, prefix: "", suffix: "", label: "operating theatres" },
        { value: 24, prefix: "", suffix: "/7", label: "emergency department" },
        { value: 98, prefix: "", suffix: "%", label: "patient satisfaction" },
      ],
    },
    year: {
      eyebrow: "Every year",
      lines: ["What a year", "looks like."],
      note: "Last full year",
      items: [
        { value: 185000, label: "Outpatient visits", text: "Consultations and follow-ups in our specialty clinics." },
        { value: 74000, label: "Imaging exams", text: "X-ray, ultrasound, CT and MRI, read by our radiologists." },
        { value: 62000, label: "Emergency visits", text: "Patients seen by the emergency department, day and night." },
        { value: 28000, label: "Admissions", text: "Patients who stayed with us for treatment or surgery." },
        { value: 9500, label: "Surgeries", text: "Operations in our theatres, planned and urgent." },
      ],
    },
    people: {
      eyebrow: "Our people",
      lines: ["The people", "behind the numbers."],
      text: "Doctors, nurses, technicians and support staff who work across departments as one team.",
      alt: "A surgical team at work",
      items: [
        { value: 1400, label: "staff members" },
        { value: 480, label: "nurses" },
        { value: 60, label: "residents in training" },
      ],
    },
  },

  heart: {
    title: ["Every heartbeat,", "one team."],
    lead: "From prevention and diagnosis to catheterization, surgery and rehabilitation, our cardiac team follows each patient through the full journey.",
    center: {
      eyebrow: "In brief",
      lines: ["A center devoted", "to every heartbeat."],
      items: [
        {
          name: "One team",
          text: "The Heart Center brings cardiologists, cardiac surgeons, nurses and rehabilitation specialists together in one place. Patients are followed by the same team from their first check-up to their last rehabilitation session.",
        },
        { name: "Cath labs", text: "Two catheterization labs and a team on call day and night, so a heart attack is treated within minutes." },
        { name: "Cardiac surgery", text: "Open-heart and minimally invasive procedures, in a theatre equipped for the heart." },
        { name: "Cardiac care unit", text: "After a procedure, patients recover in a dedicated unit, watched over by cardiac nurses around the clock." },
      ],
    },
    journey: {
      eyebrow: "The journey",
      lines: ["Five steps,", "under one roof."],
      steps: [
        { name: "Prevention", text: "Check-ups and risk screening to catch problems early." },
        { name: "Diagnosis", text: "ECG, echocardiography, stress tests and cardiac imaging." },
        { name: "Catheterization", text: "Diagnostic and interventional procedures in our cath labs." },
        { name: "Surgery", text: "Open-heart and minimally invasive cardiac surgery." },
        { name: "Rehabilitation", text: "Supervised exercise and follow-up, back to daily life." },
      ],
    },
    stats: { eyebrow: "A year at the Heart Center" },
    cta: "Visit the Heart Center website",
  },

  recognitions: {
    title: ["Recognized for", "the care we give."],
    lead: "Accreditations and awards are outside checks on our work. Each one is earned by a team, and kept by holding the standard.",
    wall: {
      eyebrow: "Certificates",
      lines: ["On the wall,", "and in the work."],
      items: [
        { year: "2026", title: "Patient safety accreditation", body: "National accreditation" },
        { year: "2026", title: "First minimally invasive valve procedure", body: "Heart Center" },
        { year: "2025", title: "Nursing excellence award", body: "Nursing department" },
        { year: "2025", title: "Emergency triage study", body: "Emergency department" },
      ],
    },
    index: {
      eyebrow: "All recognitions",
      lines: ["Year", "by year."],
      years: [
        {
          year: "2026",
          items: [
            { title: "Patient safety accreditation", body: "National accreditation" },
            { title: "First minimally invasive valve procedure", body: "Heart Center" },
            { title: "Infection control certificate", body: "Infection prevention team" },
          ],
        },
        {
          year: "2025",
          items: [
            { title: "Nursing excellence award", body: "Nursing department" },
            { title: "Laboratory quality certificate", body: "Laboratory" },
            { title: "Emergency triage study", body: "Emergency department" },
          ],
        },
        {
          year: "2024",
          items: [
            { title: "Hospital accreditation renewal", body: "National accreditation" },
            { title: "Green hospital initiative", body: "Facilities team" },
          ],
        },
      ],
    },
  },

  quality: {
    title: ["Safe care,", "every single time."],
    lead: "Quality is not a department. It is how every team works: checked every day, and improved every year.",
    goals: {
      eyebrow: "Patient safety goals",
      lines: ["Six goals", "we check daily."],
      items: [
        { name: "Identify patients correctly", text: "Two identifiers, your full name and date of birth, before every medicine, test or procedure." },
        { name: "Communicate clearly", text: "Verbal orders and critical results are read back and confirmed." },
        { name: "Use high-alert medicines safely", text: "Medicines that need extra care are stored, prepared and double-checked separately." },
        { name: "Ensure safe surgery", text: "The right patient, the right procedure and the right site, confirmed by the whole team before we begin." },
        { name: "Prevent infections", text: "Hand hygiene at every contact, monitored and reported on every ward." },
        { name: "Prevent falls", text: "Every patient's risk of falling is assessed on admission and reviewed throughout their stay." },
      ],
    },
    help: {
      eyebrow: "Your part",
      lines: ["Safety is", "a shared job."],
      items: [
        { icon: "message", name: "Speak up", text: "If something doesn't feel right, tell any member of staff." },
        { icon: "id-card", name: "Confirm your name", text: "You will be asked your name and date of birth often. It keeps you safe." },
        { icon: "pill", name: "Know your medicines", text: "Ask what each medicine is for, and bring your list from home." },
        { icon: "hand", name: "Clean hands", text: "It's always fine to ask staff whether they have cleaned their hands." },
      ],
      cta: "Share feedback",
    },
  },
};

export type AboutDict = typeof en;

const ar: AboutDict = {
  common: {
    home: "الرئيسية",
    about: "من نحن",
    breadcrumb: "مسار التصفح",
    hover: "مرّروا المؤشر للقراءة",
    tap: "اضغطوا للقراءة",
    newTab: "(يفتح في نافذة جديدة)",
    close: "إغلاق",
    view: "عرض الشهادة",
  },
  chapters: [
    { title: "من نحن", blurb: "مستشفى عام في بيروت، يضم أكثر من 30 اختصاصًا تحت سقف واحد." },
    { title: "الرسالة والرؤية", blurb: "لماذا نحن هنا، وإلى أين نمضي، والقيم التي نعمل بها." },
    { title: "الرسول الأعظم بالأرقام", blurb: "عام من الرعاية في الرسول الأعظم، بالأرقام." },
    { title: "مركز القلب", blurb: "فريق قلب واحد، من الوقاية حتى التأهيل." },
    { title: "التقديرات والشهادات", blurb: "اعتمادات وجوائز نالتها فرقنا." },
    { title: "الجودة وسلامة المرضى", blurb: "كيف نحافظ على سلامة كل مريض، كل يوم." },
  ],

  overview: {
    title: ["مستشفى", "يتمحور حول الإنسان."],
    lead: "مستشفى عام في بيروت، يرعى العائلات من المدينة ومن مختلف المناطق اللبنانية.",
    brief: {
      eyebrow: "باختصار",
      text: "مستشفى الرسول الأعظم مستشفى عام على طريق المطار في بيروت. أكثر من 30 اختصاصًا، وقسم طوارئ على مدار الساعة، ومركز متخصّص للقلب تعمل جنبًا إلى جنب، لتجد العائلات الرعاية التي تحتاجها في مكان واحد، قريبًا من منازلها.",
    },
    story: {
      eyebrow: "من نحن",
      lines: ["مستشفى واحد،", "واختصاصات عديدة."],
      text: [
        "يأتينا المرضى لاستشارة أولى، أو صورة شعاعية، أو عملية جراحية، أو حالة طارئة عند الثالثة فجرًا. وأيًّا كان سبب قدومهم، يلتقون بفرق تعرف بعضها وتعمل كفريق واحد.",
        "يتشارك أطباؤنا وممرّضونا وموظفونا الملفات والجولات والقرارات، لتستمر الرعاية بسلاسة من قسم إلى آخر.",
      ],
      cardTitle: "طريق المطار، بيروت",
      cardText: "الطوارئ مفتوحة على مدار الساعة، كل يوم",
    },
    message: {
      eyebrow: "كلمة المدير العام",
      quote: "يُقاس المستشفى بطريقة معاملته للناس في أصعب أيامهم. هذا هو المعيار الذي نلتزم به في كل قسم.",
      name: "المدير العام",
      role: "مستشفى الرسول الأعظم",
      alt: "صورة المدير العام للمستشفى",
    },
  },

  mission: {
    title: ["لماذا نحن هنا،", "وإلى أين نمضي."],
    lead: "توجّه رسالتنا ورؤيتنا كل قرار نتخذه، من تخطيط وحدة جديدة إلى استقبال المريض عند الباب.",
    statements: [
      {
        eyebrow: "رسالتنا",
        text: "تقديم رعاية آمنة وعالية الجودة وإنسانية لكل مريض، قريبًا من منزله، على يد فرق لا تتوقف عن التعلّم.",
      },
      {
        eyebrow: "رؤيتنا",
        text: "أن نكون المستشفى الذي تثق به العائلات في لبنان أولًا، والمعروف بجودة رعايته وبطريقة تعامله مع الناس.",
      },
    ],
    values: {
      eyebrow: "قيمنا",
      lines: ["خمس قيم", "نعمل بها."],
      items: [
        { name: "الرحمة", text: "نعامل كل مريض كما نحب أن تُعامَل عائلاتنا." },
        { name: "الاحترام", text: "نصون كرامة كل إنسان وخصوصيته ومعتقداته." },
        { name: "التميّز", text: "نقيس نتائجنا ونرفع المعايير باستمرار." },
        { name: "النزاهة", text: "نتعامل بصدق مع المرضى والعائلات ومع بعضنا البعض." },
        { name: "العمل الجماعي", text: "تعمل الأقسام كفريق واحد حول المريض." },
      ],
    },
  },

  numbers: {
    title: ["عام من الرعاية،", "بالأرقام."],
    lead: "خلف كل رقم مريض وعائلة وفريق. هذه أرقام آخر عام كامل لدينا.",
    glance: {
      eyebrow: "لمحة سريعة",
      lines: ["المستشفى", "في ستة أرقام."],
      items: [
        { value: 30, prefix: "+", suffix: "", label: "اختصاصًا طبيًا" },
        { value: 120, prefix: "+", suffix: "", label: "طبيبًا استشاريًا" },
        { value: 350, prefix: "", suffix: "", label: "سريرًا للاستشفاء" },
        { value: 12, prefix: "", suffix: "", label: "غرفة عمليات" },
        { value: 24, prefix: "", suffix: "/7", label: "قسم الطوارئ" },
        { value: 98, prefix: "", suffix: "%", label: "رضا المرضى" },
      ],
    },
    year: {
      eyebrow: "كل عام",
      lines: ["كيف يبدو", "عامنا."],
      note: "آخر عام كامل",
      items: [
        { value: 185000, label: "زيارة للعيادات الخارجية", text: "استشارات ومتابعات في عياداتنا المتخصّصة." },
        { value: 74000, label: "فحص تصوير", text: "أشعة وموجات فوق صوتية وتصوير مقطعي ورنين مغناطيسي، يقرؤها أطباء الأشعة لدينا." },
        { value: 62000, label: "زيارة إلى الطوارئ", text: "مرضى استقبلهم قسم الطوارئ، ليلًا ونهارًا." },
        { value: 28000, label: "حالة دخول", text: "مرضى أقاموا لدينا للعلاج أو الجراحة." },
        { value: 9500, label: "عملية جراحية", text: "عمليات في غرف العمليات لدينا، مخطّط لها وطارئة." },
      ],
    },
    people: {
      eyebrow: "فريقنا",
      lines: ["الأشخاص", "خلف الأرقام."],
      text: "أطباء وممرّضون وفنيّون وفرق دعم يعملون عبر الأقسام كفريق واحد.",
      alt: "فريق جراحي أثناء العمل",
      items: [
        { value: 1400, label: "موظف وموظفة" },
        { value: 480, label: "ممرّض وممرّضة" },
        { value: 60, label: "طبيبًا مقيمًا قيد التدريب" },
      ],
    },
  },

  heart: {
    title: ["كل نبضة،", "فريق واحد."],
    lead: "من الوقاية والتشخيص إلى القسطرة والجراحة والتأهيل، يرافق فريق القلب كل مريض في رحلته الكاملة.",
    center: {
      eyebrow: "باختصار",
      lines: ["مركز مكرّس", "لكل نبضة قلب."],
      items: [
        {
          name: "فريق واحد",
          text: "يجمع مركز القلب أطباء القلب وجرّاحيه والممرّضين واختصاصيي التأهيل في مكان واحد. يتابع الفريق نفسه المريض من أول فحص حتى آخر جلسة تأهيل.",
        },
        { name: "مختبرات القسطرة", text: "مختبران للقسطرة وفريق جاهز ليلًا ونهارًا، لعلاج النوبة القلبية خلال دقائق." },
        { name: "جراحة القلب", text: "عمليات القلب المفتوح والجراحة بأقل تدخل، في غرفة عمليات مجهّزة للقلب." },
        { name: "وحدة العناية القلبية", text: "بعد الإجراء، يتعافى المرضى في وحدة مخصّصة يرعاها ممرّضو القلب على مدار الساعة." },
      ],
    },
    journey: {
      eyebrow: "رحلة المريض",
      lines: ["خمس مراحل،", "تحت سقف واحد."],
      steps: [
        { name: "الوقاية", text: "فحوصات دورية وكشف مبكر لعوامل الخطر." },
        { name: "التشخيص", text: "تخطيط القلب والإيكو واختبارات الجهد والتصوير القلبي." },
        { name: "القسطرة", text: "إجراءات تشخيصية وعلاجية في مختبرات القسطرة." },
        { name: "الجراحة", text: "جراحة القلب المفتوح والجراحة بأقل تدخل." },
        { name: "التأهيل", text: "تمارين بإشراف طبي ومتابعة، حتى العودة إلى الحياة اليومية." },
      ],
    },
    stats: { eyebrow: "عام في مركز القلب" },
    cta: "زوروا موقع مركز القلب",
  },

  recognitions: {
    title: ["تقدير لرعاية", "نقدّمها كل يوم."],
    lead: "الاعتمادات والجوائز تقييمات خارجية لعملنا. كلٌّ منها ثمرة جهد فريق، ونحافظ عليه بالحفاظ على المعايير.",
    wall: {
      eyebrow: "الشهادات",
      lines: ["على الجدار،", "وفي العمل."],
      items: [
        { year: "2026", title: "اعتماد سلامة المرضى", body: "اعتماد وطني" },
        { year: "2026", title: "أول إجراء صمام بأقل تدخل جراحي", body: "مركز القلب" },
        { year: "2025", title: "جائزة التميز التمريضي", body: "قسم التمريض" },
        { year: "2025", title: "دراسة الفرز في الطوارئ", body: "قسم الطوارئ" },
      ],
    },
    index: {
      eyebrow: "جميع التقديرات",
      lines: ["عامًا", "بعد عام."],
      years: [
        {
          year: "2026",
          items: [
            { title: "اعتماد سلامة المرضى", body: "اعتماد وطني" },
            { title: "أول إجراء صمام بأقل تدخل جراحي", body: "مركز القلب" },
            { title: "شهادة مكافحة العدوى", body: "فريق الوقاية من العدوى" },
          ],
        },
        {
          year: "2025",
          items: [
            { title: "جائزة التميز التمريضي", body: "قسم التمريض" },
            { title: "شهادة جودة المختبر", body: "المختبر" },
            { title: "دراسة الفرز في الطوارئ", body: "قسم الطوارئ" },
          ],
        },
        {
          year: "2024",
          items: [
            { title: "تجديد اعتماد المستشفى", body: "اعتماد وطني" },
            { title: "مبادرة المستشفى الأخضر", body: "فريق المرافق" },
          ],
        },
      ],
    },
  },

  quality: {
    title: ["رعاية آمنة،", "في كل مرة."],
    lead: "الجودة ليست قسمًا، بل طريقة عمل كل فريق: تُراجَع كل يوم، وتتحسّن كل عام.",
    goals: {
      eyebrow: "أهداف سلامة المرضى",
      lines: ["ستة أهداف", "نراجعها يوميًا."],
      items: [
        { name: "التعرّف الصحيح إلى المريض", text: "معرِّفان اثنان، الاسم الكامل وتاريخ الميلاد، قبل كل دواء أو فحص أو إجراء." },
        { name: "تواصل واضح", text: "تُعاد قراءة التعليمات الشفهية والنتائج الحرجة ويُتأكَّد منها." },
        { name: "الاستخدام الآمن للأدوية عالية الخطورة", text: "تُحفظ الأدوية التي تتطلب عناية خاصة وتُحضَّر ويُتحقَّق منها مرتين، كلٌّ على حدة." },
        { name: "ضمان الجراحة الآمنة", text: "المريض الصحيح والإجراء الصحيح والموضع الصحيح، يؤكّدها الفريق كاملًا قبل البدء." },
        { name: "الوقاية من العدوى", text: "نظافة اليدين عند كل تماس، تُراقَب ويُبلَّغ عنها في كل قسم." },
        { name: "الوقاية من السقوط", text: "يُقيَّم خطر السقوط لكل مريض عند الدخول ويُراجَع طوال إقامته." },
      ],
    },
    help: {
      eyebrow: "دوركم",
      lines: ["السلامة", "مسؤولية مشتركة."],
      items: [
        { icon: "message", name: "تحدّثوا", text: "إذا شعرتم أن أمرًا ما ليس على ما يرام، أخبروا أي فرد من الفريق." },
        { icon: "id-card", name: "أكّدوا اسمكم", text: "سنسألكم عن اسمكم وتاريخ ميلادكم مرارًا، فهذا لحمايتكم." },
        { icon: "pill", name: "اعرفوا أدويتكم", text: "اسألوا عن سبب كل دواء، وأحضروا لائحة أدويتكم من المنزل." },
        { icon: "hand", name: "نظافة اليدين", text: "يمكنكم دائمًا أن تسألوا الفريق إن كانوا قد نظّفوا أيديهم." },
      ],
      cta: "شاركونا رأيكم",
    },
  },
};

export const aboutDictionaries: Record<Locale, AboutDict> = { en, ar };
