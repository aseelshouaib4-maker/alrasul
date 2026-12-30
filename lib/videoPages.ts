import type { Locale } from "./content";
import type { Series } from "./media";

type Words = { more: { label: string; title: string }; youtube: string; body: Record<Series, { title: string; text: string[] }[]> };

/** The words under a video on its own page, one stand-in text per series until each film has its own. */
export const VIDEO_PAGES: Record<Locale, Words> = {
  en: {
    more: { label: "More videos", title: "Keep watching." },
    youtube: "Watch on YouTube",
    body: {
      guides: [
        { title: "In this video", text: ["Our team takes you through the visit step by step, from what to do at home to the moment you leave.", "Watch it with the person who will come with you, so you both know what to expect."] },
        { title: "Before you come", text: ["Write down anything that is still unclear and ask us when you arrive. Your own doctor's instructions always come first."] },
      ],
      inside: [
        { title: "In this video", text: ["You meet the people who work there and see the rooms and equipment they use every day.", "They explain what they do in their own words, and what it means for patients and families."] },
        { title: "Coming to see us", text: ["If you or someone in your family will be staying with us, the team can answer your questions before you arrive."] },
      ],
      doctors: [
        { title: "In this video", text: ["One of our specialists answers the questions patients ask most, in plain words.", "It is made for patients and for the people who look after them at home."] },
        { title: "Talk to your doctor", text: ["A video gives general information and does not replace a visit. If something worries you, speak to your doctor. In an emergency, come straight to us."] },
      ],
    },
  },
  ar: {
    more: { label: "فيديوهات أخرى", title: "تابع المشاهدة." },
    youtube: "شاهد على يوتيوب",
    body: {
      guides: [
        { title: "في هذا الفيديو", text: ["يرافقك فريقنا في الزيارة خطوة بخطوة، من التحضير في المنزل حتى لحظة المغادرة.", "شاهده مع الشخص الذي سيرافقك، ليعرف كلاكما ما ينتظره."] },
        { title: "قبل أن تأتي", text: ["دوّن كل ما بقي غير واضح واسألنا عند وصولك. تعليمات طبيبك تأتي دائمًا أولًا."] },
      ],
      inside: [
        { title: "في هذا الفيديو", text: ["تتعرّف إلى العاملين في القسم وترى الغرف والأجهزة التي يستخدمونها كل يوم.", "يشرحون عملهم بكلماتهم، وما يعنيه للمرضى وعائلاتهم."] },
        { title: "عند زيارتك لنا", text: ["إذا كنت أنت أو أحد أفراد عائلتك ستقيم لدينا، يمكن للفريق الإجابة عن أسئلتك قبل وصولك."] },
      ],
      doctors: [
        { title: "في هذا الفيديو", text: ["يجيب أحد أطبائنا المتخصصين بكلمات بسيطة عن أكثر الأسئلة التي يطرحها المرضى.", "أُعدّ للمرضى ولمن يعتني بهم في المنزل."] },
        { title: "تحدّث إلى طبيبك", text: ["يقدّم الفيديو معلومات عامة ولا يغني عن زيارة الطبيب. إذا أقلقك أمر ما، فتحدّث إلى طبيبك. وفي الحالات الطارئة، توجّه إلينا فورًا."] },
      ],
    },
  },
};
