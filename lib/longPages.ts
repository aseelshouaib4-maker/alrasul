import type { StorySection } from "@/components/media/Story";
import type { Locale } from "./content";
import { ABOUT_IMAGES, DEPARTMENT_IMAGES, TEST_CLIPS, VIDEO_STILLS } from "./testImages";

const [bedside, , pharmacist, theatre, , elderCare] = ABOUT_IMAGES.quality;
const N = { wide: ABOUT_IMAGES.overview.story, pair: [bedside, elderCare], film: { src: TEST_CLIPS["emergency-day"].src, cover: VIDEO_STILLS["emergency-day"] }, photo: DEPARTMENT_IMAGES.hospitalization };
const L = { wide: DEPARTMENT_IMAGES.hospitalization, pair: [pharmacist, DEPARTMENT_IMAGES.outpatient], film: { src: TEST_CLIPS["before-surgery"].src, cover: theatre }, photo: elderCare };

/**
 * One news story and one leaflet written out long, with photos and a video in the text, to show
 * how a full page looks. PLACEHOLDER words and pictures, by `kind/slug`; the other pages keep the shared text.
 */
export const LONG_PAGES: Record<string, Record<Locale, StorySection[]>> = {
  "news/emergency-expands": {
    en: [
      {
        title: "What it means for patients",
        text: ["For patients and families, the aim is simple: shorter waits, clearer information and a team that already knows their history.", "Nothing changes in the way you reach us. The emergency department stays open day and night, through the same entrance."],
        blocks: [
          { type: "highlight", text: "More room to be seen, and more room for families to stay close." },
          { type: "photo", wide: true, src: N.wide, caption: "Sample photo: a reception with more space." },
        ],
      },
      {
        title: "Inside the new wing",
        text: ["The new wing was planned with the people who work there every day. Each area has one clear purpose, so patients move through it in fewer steps."],
        blocks: [
          { type: "sub", title: "Observation", text: ["Patients who need a few more hours of care now have their own beds, away from the busiest part of the department."] },
          { type: "pair", photos: [{ src: N.pair[0], caption: "Sample photo: care at the bedside." }, { src: N.pair[1], caption: "Sample photo: time to talk." }] },
          { type: "sub", title: "Resuscitation", text: ["A second room means the team can care for two critically ill patients at the same time."] },
          { type: "film", ...N.film, play: "Play the video", caption: "Sample video: a day with our emergency team." },
        ],
      },
      { title: "How it came about", text: ["The idea came from the people who do the work every day. Doctors, nurses and technicians set out what patients asked for most, and the hospital planned the rest around it."], blocks: [{ type: "photo", src: N.photo, caption: "Sample photo: beds ready for patients." }] },
      { title: "What comes next", text: ["Over the coming months we will follow how things go, listen to comments from patients, and share the results here."] },
    ],
    ar: [
      {
        title: "ماذا يعني ذلك للمرضى",
        text: ["الهدف بسيط للمرضى وعائلاتهم: انتظار أقصر، ومعلومات أوضح، وفريق يعرف تاريخهم الصحي.", "لا يتغير شيء في طريقة الوصول إلينا. يبقى قسم الطوارئ مفتوحًا ليلًا ونهارًا، ومن المدخل نفسه."],
        blocks: [
          { type: "highlight", text: "مساحة أكبر لاستقبال المرضى، ومساحة أكبر لتبقى العائلات قريبة منهم." },
          { type: "photo", wide: true, src: N.wide, caption: "صورة تجريبية: استقبال أوسع." },
        ],
      },
      {
        title: "داخل الجناح الجديد",
        text: ["خُطط الجناح الجديد مع من يعملون فيه كل يوم. لكل مساحة غاية واضحة، فينتقل المريض بينها بخطوات أقل."],
        blocks: [
          { type: "sub", title: "المراقبة", text: ["أصبح للمرضى الذين يحتاجون إلى ساعات إضافية من الرعاية أسرّتهم الخاصة، بعيدًا عن أكثر أجزاء القسم ازدحامًا."] },
          { type: "pair", photos: [{ src: N.pair[0], caption: "صورة تجريبية: رعاية قرب السرير." }, { src: N.pair[1], caption: "صورة تجريبية: وقت للحديث." }] },
          { type: "sub", title: "الإنعاش", text: ["تتيح الغرفة الثانية للفريق أن يعتني بمريضين في حالة حرجة في الوقت نفسه."] },
          { type: "film", ...N.film, play: "تشغيل الفيديو", caption: "فيديو تجريبي: يوم مع فريق الطوارئ." },
        ],
      },
      { title: "كيف بدأت الفكرة", text: ["جاءت الفكرة ممن يقومون بالعمل كل يوم. حدد الأطباء والممرضون والفنيون أكثر ما يطلبه المرضى، وخطط المستشفى الباقي على هذا الأساس."], blocks: [{ type: "photo", src: N.photo, caption: "صورة تجريبية: أسرّة جاهزة لاستقبال المرضى." }] },
      { title: "الخطوات المقبلة", text: ["سنتابع سير العمل في الأشهر المقبلة، ونستمع إلى ملاحظات المرضى، وننشر النتائج هنا."] },
    ],
  },
  "leaflets/before-surgery": {
    en: [
      {
        title: "A few days before",
        text: ["Your team will tell you when to stop eating and drinking, and what to do about your medicines. Follow their instructions, even if they differ from what you have read elsewhere."],
        blocks: [
          { type: "highlight", text: "If you are not sure about something, call us before the day itself." },
          { type: "pair", photos: [{ src: L.pair[0], caption: "Sample photo: ask about each of your medicines." }, { src: L.pair[1], caption: "Sample photo: go through your questions with the doctor." }] },
        ],
      },
      {
        title: "What to bring",
        text: ["Pack the evening before, so the morning stays calm."],
        blocks: [
          { type: "sub", title: "Papers", text: ["Your ID, your insurance card and any test results you were given."] },
          { type: "sub", title: "For your stay", text: ["All your medicines in their boxes, comfortable clothes and the phone number of a relative. Leave jewellery and valuables at home."] },
          { type: "photo", wide: true, src: L.wide, caption: "Sample photo: the ward where you will rest." },
        ],
      },
      {
        title: "On the day",
        text: ["Come with someone who can stay with you and take you home. The nurses will check your details more than once. This is for your safety."],
        blocks: [{ type: "film", ...L.film, play: "Play the video", caption: "Sample video: what to bring for your operation." }],
      },
      { title: "When to call us", text: ["Call if you become unwell before the operation or cannot come on time. In an emergency, come straight to us; the emergency department is open day and night."], blocks: [{ type: "photo", src: L.photo, caption: "Sample photo: we are here for your questions." }] },
    ],
    ar: [
      {
        title: "قبل أيام من العملية",
        text: ["سيخبرك فريقك متى تتوقف عن الأكل والشرب، وماذا تفعل بشأن أدويتك. اتبع تعليماته، حتى لو اختلفت عما قرأته في مكان آخر."],
        blocks: [
          { type: "highlight", text: "إذا لم تكن متأكدًا من أمر ما، فاتصل بنا قبل يوم العملية." },
          { type: "pair", photos: [{ src: L.pair[0], caption: "صورة تجريبية: اسأل عن كل دواء تتناوله." }, { src: L.pair[1], caption: "صورة تجريبية: راجع أسئلتك مع الطبيب." }] },
        ],
      },
      {
        title: "ماذا تحضر معك",
        text: ["جهّز أغراضك في المساء السابق، ليكون الصباح هادئًا."],
        blocks: [
          { type: "sub", title: "الأوراق", text: ["بطاقة الهوية وبطاقة التأمين ونتائج الفحوص التي لديك."] },
          { type: "sub", title: "لإقامتك", text: ["كل أدويتك في علبها، وملابس مريحة، ورقم هاتف أحد أقاربك. اترك المجوهرات والأغراض الثمينة في البيت."] },
          { type: "photo", wide: true, src: L.wide, caption: "صورة تجريبية: القسم الذي سترتاح فيه." },
        ],
      },
      {
        title: "يوم العملية",
        text: ["تعال مع شخص يمكنه البقاء معك ومرافقتك إلى البيت. سيتحقق الممرضون من بياناتك أكثر من مرة، وذلك من أجل سلامتك."],
        blocks: [{ type: "film", ...L.film, play: "تشغيل الفيديو", caption: "فيديو تجريبي: ماذا تحضر يوم العملية." }],
      },
      { title: "متى تتصل بنا", text: ["اتصل بنا إذا شعرت بالمرض قبل العملية أو تعذر عليك الحضور في الموعد. وفي الحالات الطارئة، توجّه إلينا فورًا، فقسم الطوارئ مفتوح ليلًا ونهارًا."], blocks: [{ type: "photo", src: L.photo, caption: "صورة تجريبية: نحن هنا للإجابة عن أسئلتك." }] },
    ],
  },
};
