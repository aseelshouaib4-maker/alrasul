import { SHOW_SAMPLES, type Locale } from "./content";
import { directory, DOCTOR_SLUGS, slugOf, type Doctor } from "./directory";
import { DEPARTMENTS } from "./doctors";
import { DEPARTMENT_IMAGES as D, HERO_IMAGES, SERVICE_IMAGES, TOPIC_IMAGES, MEDIA_IMAGES } from "./testImages";

/**
 * A doctor's page (site map: Doctors › Portfolio): Info, Achievements,
 * Podcasts, Services, Articles, Book Appointment (the button in the opening).
 *
 * What is real: the name and the specialties, from the hospital's directory.
 * What follows from the specialty: the services, and the podcasts and articles
 * of the Media pages on its subject (credited there to a team, not to a doctor).
 * What only the hospital can say of a person (achievements, languages, clinic
 * days, years) goes in FACTS. These are real people, so nothing is made up
 * about them on the live site: a part without facts is left out there, and the
 * samples below stand in only while SHOW_SAMPLES is on (lib/content.ts).
 */

export type Achievement = { year: string; title: string; text: string };
type Facts = { intro?: Record<Locale, string>; achievements?: Record<Locale, Achievement[]>; languages?: Record<Locale, string[]>; days?: number[] };

/** By slug, as in /doctors/norma-bazzi. `days`: 0 is Sunday. */
const FACTS: Record<string, Facts> = {};

type Kind = "visit" | "test" | "care";
type Row = [photo: PhotoName, kind: Kind, en: string, enText: string, ar: string, arText: string];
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

/**
 * One stand-in photo per kind of service, until the hospital sends its own.
 * The first visit to a children's doctor always shows `child`.
 */
type Shot = { src: string; at?: string };
const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=75&auto=format&fit=crop`;
const consult: Shot = { src: u("1631217868264-e5b90bb7e133"), at: "30% 35%" }; // a doctor talking with an older patient
const bedside: Shot = { src: u("1581056771107-24ca5f033842"), at: "58% 40%" }; // a doctor at a patient's bedside
const reading: Shot = { src: D.outpatient, at: "72% 40%" }; // a doctor and a patient looking at a screen
const redStethoscope: Shot = { src: u("1532938911079-1b06ac7ceec7"), at: "82% 50%" };
const pressure: Shot = { src: MEDIA_IMAGES.news["blood-pressure-saturdays"], at: "56% 40%" };
const monitor: Shot = { src: D["intensive-care"], at: "66% 40%" };
const brain: Shot = { src: u("1559757148-5c350d0d3c56"), at: "78% 50%" }; // a model of the brain
const labCoat: Shot = { src: u("1527613426441-4da17471b66d"), at: "50% 40%" }; // a scientist holding up a sample
const movement: Shot = { src: D.physiotherapy, at: "50% 40%" };
const PHOTOS = {
  child: { src: D.pediatrics, at: "50% 22%" },
  armchair: consult,
  bed: { src: D.hospitalization, at: "30% 50%" },
  blocks: { src: u("1515488042361-ee00e0ddd4e4"), at: "36% 30%" }, // a small child among toys
  brain,
  calendar: bedside,
  carm: { src: HERO_IMAGES[2], at: "30% 40%" },
  crib: { src: D.neonatal, at: "50% 45%" },
  dialysis: { src: D.dialysis, at: "50% 55%" },
  drip: bedside,
  dumbbell: movement,
  endoscope: { src: D.diagnostics, at: "44% 50%" },
  eyelaser: { src: u("1494869042583-f6c911f04b4c"), at: "42% 50%" },
  eyescan: { src: u("1483519173755-be893fab1f46"), at: "66% 50%" },
  feet: { src: D.obstetrics, at: "50% 50%" },
  gauge: reading,
  heart: pressure,
  incubator: { src: SERVICE_IMAGES[2], at: "50% 40%" },
  jug: labCoat,
  kidneys: consult,
  lamp: bedside,
  leads: monitor,
  liver: bedside,
  lungs: redStethoscope,
  microscope: { src: u("1551884170-09fb70a3a2ed"), at: "80% 40%" }, // samples prepared at a bench
  monitor: { src: SERVICE_IMAGES[1], at: "50% 35%" },
  probe: reading,
  retina: reading,
  scalpel: { src: D.operations, at: "40% 40%" },
  scanner: { src: SERVICE_IMAGES[3], at: "50% 55%" },
  stethoscope: redStethoscope,
  stomach: consult,
  strip: labCoat,
  teddy: { src: u("1515488042361-ee00e0ddd4e4"), at: "36% 30%" },
  tubes: { src: D.laboratory, at: "50% 60%" },
  wheelchair: movement,
  xray: { src: TOPIC_IMAGES.tests.src, at: "42% 40%" },
} satisfies Record<string, Shot>;
type PhotoName = keyof typeof PHOTOS;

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
      ["endoscope", "test", "Endoscopy", "A look inside the stomach and bowel.", "التنظير", "نظرة داخل المعدة والأمعاء."],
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
      ["endoscope", "care", "Child endoscopy", "Done gently, while your child sleeps.", "تنظير الأطفال", "بلطف وأثناء نوم الطفل."],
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

/** Stand-ins, only while SHOW_SAMPLES is on. They say what goes there and nothing about the person. */
const SAMPLE: Record<Locale, { intro: string; year: string; by: string; titles: string[] }> = {
  en: {
    intro: "A short introduction goes here: where the doctor trained, their years at the hospital, and what they treat most.",
    year: "Year",
    by: "Who gave it, in a few words.",
    titles: ["Award or recognition", "Certificate", "Published study", "Specialist board"],
  },
  ar: {
    intro: "هنا تعريف قصير: مكان الدراسة والتدريب، وسنوات العمل في المستشفى، وأكثر الحالات التي تُعالَج.",
    year: "السنة",
    by: "الجهة المانحة، بكلمات قليلة.",
    titles: ["جائزة أو تكريم", "شهادة", "دراسة منشورة", "شهادة اختصاص"],
  },
};
const SAMPLE_LANGUAGES: Record<Locale, string[]> = { en: ["Arabic", "English"], ar: ["العربية", "الإنكليزية"] };
const SAMPLE_DAYS = [
  [1, 3, 5],
  [2, 4],
  [1, 4],
  [2, 3, 6],
];

export type DoctorService = { photo: Shot; name: string; text: string };
export type Portfolio = {
  doctor: Doctor;
  /** two or three lines about the person, if the hospital sent them */
  intro?: string;
  achievements: Achievement[];
  languages: string[];
  /** short names of the days, first to last */
  days: string[];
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
  const sample = SAMPLE[locale];
  return {
    doctor,
    intro: facts.intro?.[locale] ?? (SHOW_SAMPLES ? sample.intro : undefined),
    achievements: facts.achievements?.[locale] ?? (SHOW_SAMPLES ? sample.titles.map((title) => ({ year: sample.year, title, text: sample.by })) : []),
    languages: facts.languages?.[locale] ?? (SHOW_SAMPLES ? SAMPLE_LANGUAGES[locale] : []),
    days: days.map((d) => t.week[d]),
    services: spec.does.map((r) => ({ photo: PHOTOS[spec.on === "children" && r[1] === "visit" ? "child" : r[0]], name: r[at], text: r[at + 1] })),
    ...MEDIA[spec.on],
  };
}

const en = {
  week: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  about: "About the doctor",
  book: "Book now",
  days: "Clinic days",
  languages: "Languages",
  years: "Years of experience",
  clinics: "Outpatient clinics",
  services: { label: "Services", lines: ["How we can help you."] },
  achievements: { label: "Achievements", lines: ["Milestones along the way."] },
  podcasts: { label: "Podcasts", lines: ["Listen and learn more."] },
  articles: { label: "Articles", lines: ["Worth reading."] },
};
export type PortfolioDict = typeof en;

const ar: PortfolioDict = {
  week: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
  about: "نبذة",
  book: "احجز الآن",
  days: "أيام العيادة",
  languages: "اللغات",
  years: "سنوات الخبرة",
  clinics: "العيادات الخارجية",
  services: { label: "الخدمات", lines: ["كيف يمكننا مساعدتكم."] },
  achievements: { label: "الإنجازات", lines: ["محطات على الطريق."] },
  podcasts: { label: "بودكاست", lines: ["استمعوا واعرفوا أكثر."] },
  articles: { label: "المقالات", lines: ["تستحق القراءة."] },
};

export const portfolioDictionaries: Record<Locale, PortfolioDict> = { en, ar };
