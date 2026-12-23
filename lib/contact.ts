import type { Locale } from "./content";
import { PLACE } from "./map";

/**
 * Contact page copy, English and Arabic. The main number, the email and the
 * address are the hospital's own. PLACEHOLDER, to be confirmed by the
 * hospital: the answers in the FAQs.
 */
export const PHONE = { label: "01 456 456", tel: "+9611456456" };
export const EMAIL = "info@alrassoul.org";
export const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${PLACE.lat},${PLACE.lon}`;

export type Faq = { q: string; a: string; link?: { label: string; href: string } };

const en = {
  title: "Contact us",
  banner: { title: ["Talk", "to us."], lead: "One number, day and night." },
  about: "Call, write or visit us. The phone is answered day and night.",
  address: "Imam Khomeini Road, Burj el-Barajneh, Beirut",
  reach: { title: "Contact info", lines: ["Call, write", "or visit."], phone: "Phone", email: "Email", address: "Address" },
  map: { region: "Street map around the hospital", go: "Get directions" },
  form: {
    title: "Send a message",
    lines: ["How can", "we help?"],
    first: "First name",
    last: "Last name",
    email: "Email address",
    message: "Message",
    send: "Send message",
    required: "Please fill this in.",
    badEmail: "Enter a full email, like name@example.com.",
    sent: "Thank you. We'll reply by email.",
    again: "Send another",
  },
  faqs: {
    label: "FAQs",
    lines: ["Quick", "answers."],
    search: "Search the questions",
    none: "Nothing found. Call us:",
    items: [
      { q: "How do I book a visit?", a: "Online, or by phone. We call you back to confirm.", link: { label: "Book now", href: "#book" } },
      { q: "When can I visit a patient?", a: "Every day, 2 pm to 8 pm. For intensive care, ask the ward first." },
      { q: "Do you take my insurance?", a: "We work with most insurers. Bring your card and we'll check your cover." },
      { q: "How do I get my test results?", a: "In the patient portal, or from the laboratory with your ID." },
      { q: "Where do I park?", a: "On site, by the main entrance.", link: { label: "See the map", href: "/contact#map" } },
      { q: "What should I bring?", a: "Your ID, insurance card, medicines list and earlier reports." },
    ] as Faq[],
  },
};

const ar: typeof en = {
  title: "تواصل معنا",
  banner: { title: ["تحدّثوا", "إلينا."], lead: "رقم واحد، ليلًا ونهارًا." },
  about: "اتصلوا بنا أو راسلونا أو زورونا. نردّ على الهاتف ليلًا ونهارًا.",
  address: "طريق الإمام الخميني، برج البراجنة، بيروت",
  reach: { title: "معلومات التواصل", lines: ["اتصلوا، راسلونا", "أو زورونا."], phone: "الهاتف", email: "البريد الإلكتروني", address: "العنوان" },
  map: { region: "خريطة الشوارع حول المستشفى", go: "احصل على الاتجاهات" },
  form: {
    title: "أرسلوا رسالة",
    lines: ["كيف", "نساعدكم؟"],
    first: "الاسم",
    last: "اسم العائلة",
    email: "البريد الإلكتروني",
    message: "الرسالة",
    send: "إرسال",
    required: "يرجى تعبئة هذه الخانة.",
    badEmail: "أدخلوا بريدًا كاملًا، مثل name@example.com.",
    sent: "شكرًا لكم. سنردّ عبر البريد الإلكتروني.",
    again: "إرسال رسالة أخرى",
  },
  faqs: {
    label: "الأسئلة الشائعة",
    lines: ["إجابات", "سريعة."],
    search: "ابحثوا في الأسئلة",
    none: "لا نتائج. اتصلوا بنا:",
    items: [
      { q: "كيف أحجز موعدًا؟", a: "عبر الموقع أو بالهاتف، ثم نتصل بكم للتأكيد.", link: { label: "احجز الآن", href: "#book" } },
      { q: "متى يمكنني زيارة مريض؟", a: "كل يوم من الثانية بعد الظهر حتى الثامنة مساءً. للعناية المركزة، اسألوا القسم أولًا." },
      { q: "هل تقبلون تأميني؟", a: "نتعامل مع معظم شركات التأمين. أحضروا بطاقتكم لنتحقّق من التغطية." },
      { q: "كيف أحصل على نتائج فحوصاتي؟", a: "عبر بوابة المريض، أو من المختبر مع بطاقة الهوية." },
      { q: "أين أوقف سيارتي؟", a: "في موقف المستشفى، قرب المدخل الرئيسي.", link: { label: "عرض الخريطة", href: "/contact#map" } },
      { q: "ماذا أُحضر معي؟", a: "الهوية وبطاقة التأمين ولائحة الأدوية والتقارير السابقة." },
    ],
  },
};

export const contactDictionaries: Record<Locale, typeof en> = { en, ar };
