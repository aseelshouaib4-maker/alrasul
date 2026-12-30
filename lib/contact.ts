import type { Locale } from "./content";
import { PLACE } from "./map";

/**
 * Contact page copy, English and Arabic. From the hospital's own site
 * (alrassoul.org, read 2026-12-29): the two phone numbers and the visiting hours.
 * TO BE CONFIRMED by the hospital: the address (other pages of this site say
 * Airport Road), the email (their site shows info@alrassoul.com), a direct
 * emergency number (the main line stands in), who handles complaints, the three
 * steps after a message, and every FAQ answer except the visiting hours.
 */
export const PHONE = { label: "01 456 456", tel: "+9611456456" };
export const CLINICS = { label: "01 452 715", tel: "+9611452715" };
export const EMAIL = "info@alrassoul.org";
export const DIRECTIONS = `https://www.google.com/maps/dir/?api=1&destination=${PLACE.lat},${PLACE.lon}`;

export type Faq = { q: string; a: string; link?: { label: string; href: string } };
/** What a message is about: `visit` asks for the department and the day too. */
export type Kind = { name: string; msg: string; send: string; visit?: boolean };

const en = {
  title: "Contact us",
  about: "Call, write or visit us. The phone is answered day and night.",
  info: { label: "Contact info", title: "Call, write or visit.", main: "Main line", clinics: "Clinics", email: "Email", address: "Address", place: "Imam Khomeini Road, Burj el-Barajneh, Beirut", go: "Get directions", region: "Street map around the hospital" },
  em: {
    label: "Emergency",
    line: "Open 24 hours, every day",
    call: "Call now",
    go: "Get directions",
  },
  form: {
    label: "Messages and complaints",
    title: "We're listening.",
    text: "Ask a question, tell us what went wrong, or thank someone who helped you.",
    types: [
      { name: "Question", msg: "Your question", send: "Send question" },
      { name: "Complaint", msg: "What happened?", send: "Send complaint", visit: true },
      { name: "Thank you", msg: "Who helped you, and how?", send: "Send thanks", visit: true },
    ] as Kind[],
    name: "Full name",
    phone: "Phone",
    dept: "Department",
    deptPick: "Choose",
    date: "Date of the visit",
    required: "Please fill this in.",
    badPhone: "Enter a full phone number.",
    sent: "Thank you. We have your message, and we'll call you back.",
    again: "Send another",
    next: "What happens next",
    steps: [
      { t: "We read it", d: "Your message goes to patient relations." },
      { t: "We look into it", d: "With the department and the people involved." },
      { t: "We call you back", d: "With an answer, on the number you leave." },
    ],
  },
  faqs: {
    label: "FAQs",
    title: "Before you come.",
    items: [
      { q: "When can I visit a patient?", a: "Every day, 9 am to 12 noon and 3 pm to 8 pm. Intensive care is open to visitors from 2 pm to 3 pm." },
      { q: "How do I book an appointment?", a: "Online or by phone. We call you back to confirm.", link: { label: "Book now", href: "#book" } },
      { q: "Do you take my insurance?", a: "We work with most insurers. Bring your card and we'll check your cover." },
      { q: "How do I get my test results?", a: "In the patient portal, or from the laboratory with your ID." },
      { q: "Where do I park?", a: "On site, by the main entrance." },
      { q: "What should I bring?", a: "Your ID, insurance card, medicines list and earlier reports." },
    ] as Faq[],
  },
};
const ar: typeof en = {
  title: "تواصل معنا",
  about: "اتصلوا بنا أو راسلونا أو زورونا. نردّ على الهاتف ليلًا ونهارًا.",
  info: { label: "معلومات التواصل", title: "اتصلوا، راسلونا أو زورونا.", main: "الرقم الرئيسي", clinics: "العيادات", email: "البريد الإلكتروني", address: "العنوان", place: "طريق الإمام الخميني، برج البراجنة، بيروت", go: "احصل على الاتجاهات", region: "خريطة الشوارع حول المستشفى" },
  em: {
    label: "الطوارئ",
    line: "على مدار الساعة، كل يوم",
    call: "اتصلوا الآن",
    go: "احصل على الاتجاهات",
  },
  form: {
    label: "الرسائل والشكاوى",
    title: "نحن نصغي إليكم.",
    text: "اطرحوا سؤالًا، أو أخبرونا بما لم يكن على ما يرام، أو اشكروا من ساعدكم.",
    types: [
      { name: "سؤال", msg: "سؤالكم", send: "إرسال السؤال" },
      { name: "شكوى", msg: "ماذا حدث؟", send: "إرسال الشكوى", visit: true },
      { name: "شكر", msg: "من ساعدكم، وكيف؟", send: "إرسال الشكر", visit: true },
    ],
    name: "الاسم الكامل",
    phone: "الهاتف",
    dept: "القسم",
    deptPick: "اختاروا",
    date: "تاريخ الزيارة",
    required: "يرجى تعبئة هذه الخانة.",
    badPhone: "أدخلوا رقم هاتف كاملًا.",
    sent: "شكرًا لكم. وصلتنا رسالتكم، وسنتصل بكم.",
    again: "إرسال رسالة أخرى",
    next: "ما الذي يحدث بعد ذلك",
    steps: [
      { t: "نقرأها", d: "تصل رسالتكم إلى قسم علاقات المرضى." },
      { t: "نتحقّق من الأمر", d: "مع القسم والأشخاص المعنيين." },
      { t: "نتصل بكم", d: "لنردّ عليكم، على الرقم الذي تتركونه." },
    ],
  },
  faqs: {
    label: "الأسئلة الشائعة",
    title: "قبل أن تزورونا.",
    items: [
      { q: "متى يمكنني زيارة مريض؟", a: "كل يوم من 9 صباحًا حتى 12 ظهرًا، ومن 3 بعد الظهر حتى 8 مساءً. أما العناية المركزة فمن 2 حتى 3 بعد الظهر." },
      { q: "كيف أحجز موعدًا؟", a: "عبر الموقع أو بالهاتف، ثم نتصل بكم للتأكيد.", link: { label: "احجز الآن", href: "#book" } },
      { q: "هل تقبلون تأميني؟", a: "نتعامل مع معظم شركات التأمين. أحضروا بطاقتكم لنتحقّق من التغطية." },
      { q: "كيف أحصل على نتائج فحوصاتي؟", a: "عبر بوابة المريض، أو من المختبر مع بطاقة الهوية." },
      { q: "أين أوقف سيارتي؟", a: "في موقف المستشفى، قرب المدخل الرئيسي." },
      { q: "ماذا أُحضر معي؟", a: "الهوية وبطاقة التأمين ولائحة الأدوية والتقارير السابقة." },
    ],
  },
};
export const contactDictionaries: Record<Locale, typeof en> = { en, ar };
