/**
 * About us: the copy of its one page, in the six sections of the signed site map
 * (general info, mission and vision, RAH in numbers, Beirut Cardiac Institution brief,
 * recognitions, quality and patient safety), in English and Arabic.
 *
 * NOTE: figures, recognitions, mission and vision are PLACEHOLDER copy carried
 * over from the prototype. Replace with RAH's approved content before launch.
 * The six checks follow the international patient safety goals.
 */
import type { Locale } from "./content";

const en = {
  name: "About us",
  who: {
    label: "Who we are",
    title: ["One hospital", "for the whole", "family."],
    text: "Al-Rassoul Al-Aazam Hospital is a general hospital in Beirut. Over 30 specialties, a 24-hour emergency department and the Beirut Cardiac Institution work under one roof, so you find the care you need in one place, close to home.",
    cta: "Our departments",
    alt: "A nurse hands a newborn to the mother",
    altSmall: "A doctor and nurses talking at the desk",
  },
  purpose: {
    label: "Mission and vision",
    title: ["What guides us", "every day."],
    alts: ["A nurse checking a patient at the bedside", "A surgical team at work"],
    mission: { word: "Mission", text: "Safe, high-quality and compassionate care for every patient, from teams who never stop learning." },
    vision: { word: "Vision", text: "To be the hospital families in Lebanon trust first, for its care and for the way it treats people." },
  },
  numbers: {
    label: "RAH in numbers",
    title: ["What stands", "behind", "your care."],
    text: "Specialists, theatres and an emergency department that work together, day and night.",
    items: [
      { value: 30, prefix: "", suffix: "+", label: "Specialties", text: "From a first check-up to complex surgery, in one place.", alt: "A technician preparing a patient for a scan" },
      { value: 120, prefix: "", suffix: "+", label: "Consultants", text: "Physicians who share records, rounds and decisions.", alt: "A doctor and nurses at the monitoring desk" },
      { value: 200, prefix: "", suffix: "+", label: "Beds", text: "For short stays, long stays and intensive care.", alt: "A patient room with its bed made" },
      { value: 12, prefix: "", suffix: "", label: "Operating theatres", text: "For planned operations and for urgent ones.", alt: "A surgical team operating" },
      { value: 24, prefix: "", suffix: "/7", label: "Emergency", text: "Open every hour of every day, with specialists on call.", alt: "The emergency department's reception desk" },
    ],
  },
  heart: {
    label: "Beirut Cardiac Institution",
    /** either side of the photo, a word to a line */
    words: [["Beirut", "Cardiac"], ["Institution"]],
    title: ["The same team,", "from first check-up", "to recovery."],
    text: "Cardiologists, surgeons, nurses and rehabilitation specialists work together in one place, with catheterization labs ready day and night.",
    cta: "Visit BCI",
    alt: "The cardiac team during a catheterization, watching the heart's arteries on a large screen",
  },
  recognitions: {
    label: "Recognitions",
    title: ["Standards we meet,", "awards we earned."],
    cta: "All achievements",
    items: [
      { year: "2026", title: "Patient safety accreditation" },
      { year: "2026", title: "First minimally invasive valve procedure" },
      { year: "2025", title: "Nursing excellence award" },
      { year: "2025", title: "Emergency triage study" },
      { year: "2026", title: "Infection control certificate" },
      { year: "2025", title: "Laboratory quality certificate" },
    ],
  },
  quality: {
    label: "Quality and patient safety",
    title: ["Six checks", "around every bed."],
    alts: ["A nurse beside a patient's bed", "A doctor and nurses talking at the desk", "A pharmacist at the shelves", "A surgical team at work", "A specialist in gloves and a mask", "A hospital bed with its rail raised"],
    items: [
      { name: "Right patient", text: "We ask your name and date of birth before every medicine, test or procedure." },
      { name: "Clear communication", text: "Critical results and spoken orders are read back and confirmed." },
      { name: "Safe medicines", text: "High-alert medicines are stored apart and checked twice." },
      { name: "Safe surgery", text: "The whole team confirms the patient, the procedure and the site before we begin." },
      { name: "Clean hands", text: "Hands are cleaned at every contact, on every ward." },
      { name: "Preventing falls", text: "Your risk of falling is assessed on admission and reviewed throughout your stay." },
    ],
  },
};
export type AboutUs = typeof en;

const ar: AboutUs = {
  name: "عن المستشفى",
  who: {
    label: "من نحن",
    title: ["مستشفى واحد", "لكل أفراد", "العائلة."],
    text: "مستشفى الرسول الأعظم مستشفى عام في بيروت. أكثر من 30 اختصاصًا، وقسم طوارئ على مدار الساعة، ومركز بيروت للقلب تعمل تحت سقف واحد، لتجدوا الرعاية التي تحتاجونها في مكان واحد، قريبًا من منازلكم.",
    cta: "أقسامنا",
    alt: "ممرّضة تسلّم مولودًا إلى أمّه",
    altSmall: "طبيب وممرّضتان يتحدّثون عند المكتب",
  },
  purpose: {
    label: "الرسالة والرؤية",
    title: ["ما يوجّهنا", "كل يوم."],
    alts: ["ممرّض يعاين مريضًا بجانب السرير", "فريق جراحي أثناء العمل"],
    mission: { word: "رسالتنا", text: "رعاية آمنة وعالية الجودة وإنسانية لكل مريض، على يد فرق لا تتوقف عن التعلّم." },
    vision: { word: "رؤيتنا", text: "أن نكون المستشفى الذي تثق به العائلات في لبنان أولًا، لجودة رعايته ولطريقة تعامله مع الناس." },
  },
  numbers: {
    label: "المستشفى بالأرقام",
    title: ["ما يقف", "وراء", "رعايتكم."],
    text: "اختصاصيون وغرف عمليات وقسم طوارئ يعملون معًا، ليلًا ونهارًا.",
    items: [
      { value: 30, prefix: "+", suffix: "", label: "اختصاصًا", text: "من أول فحص إلى أدقّ الجراحات، في مكان واحد.", alt: "فنّي يحضّر مريضًا للتصوير" },
      { value: 120, prefix: "+", suffix: "", label: "طبيبًا استشاريًا", text: "أطباء يتشاركون الملفات والجولات والقرارات.", alt: "طبيب وممرّضتان عند مكتب المراقبة" },
      { value: 200, prefix: "+", suffix: "", label: "سرير", text: "للإقامة القصيرة والطويلة وللعناية المركّزة.", alt: "غرفة مريض وسريرها مرتّب" },
      { value: 12, prefix: "", suffix: "", label: "غرفة عمليات", text: "للعمليات المخطّط لها وللحالات الطارئة.", alt: "فريق جراحي أثناء عملية" },
      { value: 24, prefix: "", suffix: "/7", label: "الطوارئ", text: "مفتوحة في كل ساعة من كل يوم، مع اختصاصيين جاهزين للاستدعاء.", alt: "مكتب الاستقبال في قسم الطوارئ" },
    ],
  },
  heart: {
    label: "مركز بيروت للقلب",
    words: [["مركز", "بيروت"], ["للقلب"]],
    title: ["الفريق نفسه،", "من أول فحص", "حتى التعافي."],
    text: "أطباء القلب والجرّاحون والممرّضون واختصاصيو التأهيل يعملون معًا في مركز واحد، مع مختبرات قسطرة جاهزة ليلًا ونهارًا.",
    cta: "زيارة مركز بيروت للقلب",
    alt: "فريق القلب أثناء عملية قسطرة، يتابع شرايين القلب على شاشة كبيرة",
  },
  recognitions: {
    label: "التقديرات والشهادات",
    title: ["معايير نلتزم بها،", "وجوائز نلناها."],
    cta: "جميع الإنجازات",
    items: [
      { year: "2026", title: "اعتماد سلامة المرضى" },
      { year: "2026", title: "أول إجراء صمام بأقل تدخل جراحي" },
      { year: "2025", title: "جائزة التميز التمريضي" },
      { year: "2025", title: "دراسة الفرز في الطوارئ" },
      { year: "2026", title: "شهادة مكافحة العدوى" },
      { year: "2025", title: "شهادة جودة المختبر" },
    ],
  },
  quality: {
    label: "الجودة وسلامة المرضى",
    title: ["ستة إجراءات تحقّق", "حول كل سرير."],
    alts: ["ممرّض بجانب سرير مريض", "طبيب وممرّضتان يتحدّثون عند المكتب", "صيدلي أمام الرفوف", "فريق جراحي أثناء العمل", "اختصاصي بقفّازات وكمامة", "سرير مستشفى بحاجز مرفوع"],
    items: [
      { name: "المريض الصحيح", text: "نسألكم عن الاسم وتاريخ الميلاد قبل كل دواء أو فحص أو إجراء." },
      { name: "تواصل واضح", text: "تُعاد قراءة النتائج الحرجة والتعليمات الشفهية ويُتأكَّد منها." },
      { name: "أدوية آمنة", text: "تُحفظ الأدوية عالية الخطورة منفصلة ويُتحقَّق منها مرتين." },
      { name: "جراحة آمنة", text: "يؤكّد الفريق كاملًا هوية المريض والإجراء والموضع قبل البدء." },
      { name: "أيدٍ نظيفة", text: "تُنظَّف اليدان عند كل تماس، في كل قسم." },
      { name: "الوقاية من السقوط", text: "يُقيَّم خطر السقوط عند الدخول ويُراجَع طوال الإقامة." },
    ],
  },
};

export const aboutUs: Record<Locale, AboutUs> = { en, ar };
