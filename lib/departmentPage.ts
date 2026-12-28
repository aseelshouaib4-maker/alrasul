import type { Locale } from "./content";
import type { DepartmentSlug } from "./departments";
import { ABOUT_IMAGES, DEPARTMENT_IMAGES } from "./testImages";

/**
 * What a department's own page adds to lib/departments.ts: its introduction,
 * in both languages, and its photos. The introductions only say what the
 * hospital's own site says about the department (alrassoul.org, December 2026).
 */
type Intro = { lines: string[]; text: string };

const en: Record<DepartmentSlug, Intro> = {
  emergency: {
    lines: ["Here for you,", "day and night."],
    text: "Our emergency department never closes. The resuscitation room is ready for critical heart cases, X-rays are kept for emergency patients only, and children have a wing of their own.",
  },
  outpatient: {
    lines: ["Most specialties,", "one building."],
    text: "Our specialists see patients here from morning to evening. Eye care is part of it too, with laser treatment for the retina and detailed imaging of the eye.",
  },
  pediatrics: {
    lines: ["Care that grows", "with your child."],
    text: "We look after children from one month to 12 years. Parents have space to stay beside them, two fully equipped rooms are kept for intensive care, and a playroom gives them a break from the ward.",
  },
  obstetrics: {
    lines: ["A gentle start", "for you both."],
    text: "We are a UNICEF baby-friendly hospital. Mothers give birth in fully equipped delivery rooms, rest in a ward of 14 beds and two suites, and newborns spend their first days in a wing made for them.",
  },
  neonatal: {
    lines: ["For the smallest", "patients of all."],
    text: "Some newborns need more help in their first days. Our team is trained to care for them, and we receive newborns referred to us from across Lebanon.",
  },
  "intensive-care": {
    lines: ["Close care,", "every hour."],
    text: "We care for people with serious conditions and for critical cases after surgery. Up to 15 patients are monitored closely, day and night.",
  },
  operations: {
    lines: ["From surgery", "to waking up."],
    text: "Our operating rooms are equipped for each surgical specialty. When the operation is over, the recovery team stays close as you wake.",
  },
  transplant: {
    lines: ["For adults", "and children alike."],
    text: "We transplant livers and kidneys from living or deceased donors, and the pancreas alone or with a kidney. We also operate on tumours of the liver and pancreas, with three intensive care beds kept for transplant patients.",
  },
  imaging: {
    lines: ["A clearer view", "of your health."],
    text: "A 640-slice CT shows the heart quickly and clearly, and MRI covers the whole body in 3D. Ultrasound gives live images without radiation, and fluoroscopy follows the vessels as they move.",
  },
  laboratory: {
    lines: ["Results you", "can rely on."],
    text: "A wide range of tests is done here, on site, so results are accurate and on time. An outside programme checks the quality of our work.",
  },
  diagnostics: {
    lines: ["The right test,", "led by a specialist."],
    text: "Our specialists look into the stomach and bowel, the bile ducts and pancreas, the brain, the muscles and nerves, the lungs and the bladder, each with a test made for it.",
  },
  dialysis: {
    lines: ["Comfort and privacy", "at every session."],
    text: "Dialysis takes time, so we make it comfortable and private. A dedicated, trained team is with you at every session, and you can see a nephrologist in the kidney clinic.",
  },
  physiotherapy: {
    lines: ["Move, heal,", "get back to life."],
    text: "Therapy starts on the ward, during your stay. After you go home, you can continue with sessions by appointment.",
  },
  hospitalization: {
    lines: ["Four floors,", "made for rest."],
    text: "Patient rooms are equipped, comfortable and private. If you would like more space for you and your family, there are suites too.",
  },
};

const ar: Record<DepartmentSlug, Intro> = {
  emergency: {
    lines: ["معك في كل ساعة،", "ليلًا ونهارًا."],
    text: "قسم الطوارئ مفتوح على مدار الساعة. غرفة الإنعاش مجهّزة لحالات القلب الخطرة، والأشعة مخصّصة لمرضى الطوارئ وحدهم، وللأطفال جناح خاص بهم.",
  },
  outpatient: {
    lines: ["معظم الاختصاصات", "في مبنى واحد."],
    text: "يستقبلك أطباؤنا الاختصاصيون هنا من الصباح حتى المساء. وتشمل العيادات طب العيون، مع علاج الشبكية بالليزر وتصوير دقيق للعين.",
  },
  pediatrics: {
    lines: ["رعاية تكبر", "مع طفلك."],
    text: "نرعى الأطفال من عمر الشهر حتى 12 سنة. للأهل مكان مريح إلى جانبهم، وللعناية المركّزة غرفتان مجهّزتان بالكامل، وغرفة الألعاب استراحة من أجواء القسم.",
  },
  obstetrics: {
    lines: ["بداية هانئة", "لكِ ولمولودك."],
    text: "مستشفانا صديق للأطفال بتصنيف اليونيسف. غرف الولادة مجهّزة بالكامل، وجناح النساء يضم 14 سريرًا وجناحين خاصين، ولحديثي الولادة جناح لأيامهم الأولى.",
  },
  neonatal: {
    lines: ["عناية فائقة", "بأصغر المرضى."],
    text: "يحتاج بعض المواليد إلى رعاية أكبر في أيامهم الأولى. فريقنا متخصّص برعايتهم، ونستقبل المواليد المحالين إلينا من مختلف المناطق اللبنانية.",
  },
  "intensive-care": {
    lines: ["رعاية قريبة", "في كل ساعة."],
    text: "نرعى أصحاب الإصابات والحالات الخطرة، والحالات الحرجة بعد الجراحة. ونراقب حتى 15 مريضًا بدقة، ليلًا ونهارًا.",
  },
  operations: {
    lines: ["من الجراحة", "حتى الإفاقة."],
    text: "غرف العمليات مجهّزة لكل اختصاص جراحي. وبعد انتهاء العملية، يبقى فريق الإنعاش قريبًا منك حتى تفيق.",
  },
  transplant: {
    lines: ["بداية جديدة", "للبالغين والأطفال."],
    text: "نزرع الكبد والكلى من متبرّع حي أو متوفى دماغيًا، والبنكرياس وحده أو مع الكلية. ونستأصل أورام الكبد والبنكرياس، مع ثلاثة أسرّة عناية مخصّصة لمرضى الزرع.",
  },
  imaging: {
    lines: ["صورة أوضح", "عن صحتك."],
    text: "يُظهر التصوير المقطعي القلب بـ640 مقطعًا، بسرعة ووضوح، ويصوّر الرنين المغناطيسي الجسم كله بثلاثة أبعاد. ويعطي التصوير الصوتي صورًا مباشرة، والتصوير التنظيري صورًا متحركة للشرايين.",
  },
  laboratory: {
    lines: ["نتائج", "يمكنك الوثوق بها."],
    text: "نُجري مجموعة واسعة من التحاليل داخل المستشفى، لتصلك النتائج دقيقة وسريعة. ويشرف برنامج خارجي على ضبط جودة عملنا.",
  },
  diagnostics: {
    lines: ["الفحص المناسب،", "بإشراف اختصاصي."],
    text: "يفحص اختصاصيونا المعدة والأمعاء، والقنوات الصفراوية والبنكرياس، والدماغ، والعضلات والأعصاب، والرئتين والمثانة، ولكل منها فحص خاص بها.",
  },
  dialysis: {
    lines: ["راحة وخصوصية", "في كل جلسة."],
    text: "يحتاج غسيل الكلى إلى وقت، لذلك نحرص على راحتك وخصوصيتك. يرافقك فريق متخصّص في كل جلسة، ويمكنك زيارة اختصاصي الكلى في العيادة.",
  },
  physiotherapy: {
    lines: ["للحركة والتعافي", "والعودة إلى الحياة."],
    text: "يبدأ العلاج من غرفتك خلال إقامتك في المستشفى. وبعد عودتك إلى المنزل، يمكنك متابعته بجلسات بموعد مسبق.",
  },
  hospitalization: {
    lines: ["أربعة طوابق", "مهيّأة لراحتك."],
    text: "غرف المرضى مجهّزة ومريحة وخاصة. وإذا أردت مساحة أوسع لك ولعائلتك، فلدينا أجنحة أيضًا.",
  },
};
export const departmentIntros: Record<Locale, Record<DepartmentSlug, Intro>> = { en, ar };

/** The few words of this page that lib/departments.ts does not have. */
export const departmentPageWords = {
  en: { about: "About the department", book: "Book", view: "View profile" },
  ar: { about: "عن القسم", book: "احجز", view: "عرض الملف" },
} satisfies Record<Locale, unknown>;

/**
 * The page's photos, stand-ins until the hospital's own arrive: the banner, the
 * introduction and one per service, in the services' order. None is used twice
 * on a page. `at` is the part to keep in view; `side` is where the white card
 * stands, away from the photo's subject, the same in both languages.
 */
export type Shot = { src: string; at?: string };
type Photos = { banner: string; intro: Shot & { side?: "left" | "right" }; services: Shot[] };

const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=75&auto=format&fit=crop`;
const rah = (name: string) => `/images/rah/${name}.jpg`;
const D = DEPARTMENT_IMAGES;
const S = {
  lobby: ABOUT_IMAGES.overview.story,
  consult: u("1631217868264-e5b90bb7e133"), // a doctor talking with an older patient
  bedside: u("1581056771107-24ca5f033842"), // a doctor at a patient's bedside
  redStethoscope: u("1532938911079-1b06ac7ceec7"),
  iris: u("1483519173755-be893fab1f46"),
  eye: u("1494869042583-f6c911f04b4c"),
  play: u("1515488042361-ee00e0ddd4e4"), // a small child among toys
  xray: u("1530497610245-94d3c16cda28"), // an X-ray of a hand
  ambulance: u("1554734867-bf3c00a49371"),
  room: "/images/test/room.jpg",
  theatreRoom: u("1516549655169-df83a0774514"), // an operating room, ready
  emptyTheatre: u("1551076805-e1869033e561"),
  theatre: u("1551601651-2a8555f1a136"),
  ring: u("1579684385127-1ef15d508118"), // a surgical team looking down
  heart: u("1530026405186-ed1f139313f8"), // a model of the heart
  brain: u("1559757148-5c350d0d3c56"), // a model of the brain
  bench: u("1551884170-09fb70a3a2ed"), // samples prepared at a bench
  labCoat: u("1527613426441-4da17471b66d"), // a scientist holding up a sample
  scientists: u("1760074032600-36943c264fbf"),
  pressure: u("1631815588090-d4bfec5b1ccb"), // a blood pressure check
  massage: u("1519824145371-296894a0daa9"), // hands working on a shoulder
};

export const departmentPhotos: Record<DepartmentSlug, Photos> = {
  emergency: {
    banner: S.ambulance,
    intro: { src: D.emergency, at: "50% 40%" },
    services: [{ src: D["intensive-care"], at: "66% 40%" }, { src: S.xray, at: "42% 40%" }, { src: S.room }, { src: S.play, at: "36% 30%" }],
  },
  outpatient: {
    banner: S.lobby,
    intro: { src: S.consult, at: "50% 25%" },
    services: [{ src: S.redStethoscope, at: "82% 50%" }, { src: S.iris, at: "66% 50%" }, { src: S.eye, at: "42% 50%" }, { src: D.outpatient, at: "72% 40%" }],
  },
  pediatrics: {
    banner: S.lobby,
    intro: { src: D.pediatrics, at: "50% 22%", side: "right" },
    services: [{ src: D.hospitalization, at: "30% 50%" }, { src: D["intensive-care"], at: "66% 40%" }, { src: S.play, at: "36% 30%" }, { src: rah("service-maternity"), at: "50% 40%" }],
  },
  obstetrics: {
    banner: D.obstetrics,
    intro: { src: D.pediatrics, at: "50% 22%" },
    services: [{ src: S.theatreRoom, at: "62% 50%" }, { src: D.hospitalization, at: "30% 50%" }, { src: rah("service-maternity"), at: "50% 40%" }],
  },
  neonatal: {
    banner: D.obstetrics,
    intro: { src: D.neonatal, at: "50% 45%", side: "left" },
    services: [{ src: D["intensive-care"], at: "66% 40%" }, { src: S.ambulance, at: "84% 60%" }],
  },
  "intensive-care": {
    banner: D.hospitalization,
    intro: { src: D["intensive-care"], at: "50% 35%", side: "left" },
    services: [{ src: D.emergency }, { src: rah("service-cardiology"), at: "50% 35%" }, { src: S.room }],
  },
  operations: {
    banner: S.emptyTheatre,
    intro: { src: D.operations, at: "50% 40%" },
    services: [{ src: S.theatreRoom, at: "62% 50%" }, { src: rah("service-cardiology"), at: "50% 35%" }],
  },
  transplant: {
    banner: S.theatre,
    intro: { src: D.transplant, at: "50% 50%" },
    services: [{ src: rah("service-surgery"), at: "50% 50%" }, { src: D.operations, at: "40% 40%" }, { src: S.ring }, { src: D["intensive-care"], at: "66% 40%" }],
  },
  imaging: {
    banner: D.outpatient,
    intro: { src: D.imaging },
    services: [{ src: S.heart, at: "50% 60%" }, { src: rah("service-diagnostics"), at: "50% 55%" }, { src: rah("find-team"), at: "50% 30%" }, { src: rah("hero-cath-lab"), at: "30% 40%" }],
  },
  laboratory: {
    banner: S.scientists,
    intro: { src: D.laboratory, at: "50% 60%" },
    services: [{ src: S.bench, at: "80% 40%" }, { src: S.labCoat, at: "50% 40%" }],
  },
  diagnostics: {
    banner: D.imaging,
    intro: { src: S.bedside, at: "50% 25%" },
    services: [
      { src: D.diagnostics, at: "44% 50%" },
      { src: D.outpatient, at: "72% 40%" },
      { src: S.brain, at: "78% 50%" },
      { src: S.xray, at: "42% 40%" },
      { src: D["intensive-care"], at: "66% 40%" },
      { src: S.consult, at: "30% 40%" },
      { src: S.labCoat, at: "50% 40%" },
      { src: S.pressure, at: "56% 40%" },
    ],
  },
  dialysis: {
    banner: D.hospitalization,
    intro: { src: D.dialysis, at: "50% 55%", side: "left" },
    services: [{ src: rah("service-cardiology"), at: "50% 35%" }, { src: S.consult, at: "30% 40%" }],
  },
  physiotherapy: {
    banner: S.lobby,
    intro: { src: D.physiotherapy, at: "50% 40%", side: "left" },
    services: [{ src: S.bedside, at: "58% 40%" }, { src: S.massage, at: "50% 50%" }],
  },
  hospitalization: {
    banner: S.lobby,
    intro: { src: D.hospitalization, at: "50% 60%" },
    services: [{ src: S.room, at: "50% 50%" }, { src: S.bedside, at: "58% 40%" }],
  },
};
