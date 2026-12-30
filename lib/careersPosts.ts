import type { Locale } from "./content";

/**
 * What the job's own page says, by the vacancy's slug (lib/careers.ts): about
 * the job, what the work is, what is asked for. SAMPLE TEXT, written to judge
 * the page with: the hospital's own postings must replace it.
 */
export type Post = { about: string; duties: string[]; asks: string[] };

export const POSTS: Record<string, Record<Locale, Post>> = {
  "icu-nurse": {
    en: {
      about: "You care for one or two critically ill patients a shift, as part of the intensive care team. You follow each patient closely, and keep their family informed.",
      duties: ["Monitor patients and record their condition", "Give medication and treatment as prescribed", "Operate ventilators, monitors and infusion pumps", "Hand over clearly to the next shift", "Support patients’ families"],
      asks: ["Degree in nursing", "Licence to practise in Lebanon", "2 years in critical care", "Arabic, and good English or French", "Ready to work day and night shifts"],
    },
    ar: {
      about: "رعاية مريض أو مريضين في حالة حرجة في كل مناوبة، ضمن فريق العناية المركزة، مع متابعة دقيقة لكل مريض وإبقاء عائلته على اطلاع.",
      duties: ["مراقبة المرضى وتدوين حالتهم", "إعطاء الأدوية والعلاج بحسب الوصفة", "تشغيل أجهزة التنفّس والمراقبة ومضخّات المصل", "تسليم المناوبة بوضوح إلى الزملاء", "مساندة عائلات المرضى"],
      asks: ["إجازة في التمريض", "إذن مزاولة المهنة في لبنان", "سنتان من الخبرة في العناية الحرجة", "العربية، مع إلمام جيد بالإنكليزية أو الفرنسية", "الاستعداد للعمل في مناوبات نهارية وليلية"],
    },
  },
  pharmacist: {
    en: {
      about: "You review the medication of patients on the wards and advise doctors and nurses on its safe use.",
      duties: ["Check prescriptions, doses and interactions", "Advise the wards on medication", "Explain treatment to patients before they go home", "Follow the stock of critical medication"],
      asks: ["Degree in pharmacy", "Pharmacy licence in Lebanon", "Hospital experience is a plus", "Arabic, and good English or French"],
    },
    ar: {
      about: "مراجعة أدوية المرضى في الأقسام، وتقديم المشورة للأطباء والممرّضين حول استعمالها الآمن.",
      duties: ["التحقق من الوصفات والجرعات والتداخلات الدوائية", "تقديم المشورة للأقسام حول الأدوية", "شرح العلاج للمرضى قبل خروجهم", "متابعة مخزون الأدوية الأساسية"],
      asks: ["إجازة في الصيدلة", "إذن مزاولة مهنة الصيدلة في لبنان", "تُفضَّل الخبرة في المستشفيات", "العربية، مع إلمام جيد بالإنكليزية أو الفرنسية"],
    },
  },
  "er-physician": {
    en: {
      about: "You receive and treat emergency patients, day and night, and lead the team on your shift.",
      duties: ["Assess patients and set priorities", "Stabilise and treat urgent cases", "Request tests and read their results", "Refer patients to the right specialty", "Lead the nurses and residents on shift"],
      asks: ["Medical degree", "Board certification in emergency medicine", "Registered with the Order of Physicians", "Advanced life support certificate", "Ready to work day and night shifts"],
    },
    ar: {
      about: "استقبال مرضى الطوارئ وعلاجهم، ليلًا ونهارًا، وقيادة الفريق خلال المناوبة.",
      duties: ["تقييم المرضى وتحديد الأولويات", "تثبيت الحالات العاجلة وعلاجها", "طلب الفحوص وقراءة نتائجها", "تحويل المرضى إلى الاختصاص المناسب", "قيادة الممرّضين والأطباء المقيمين في المناوبة"],
      asks: ["شهادة في الطب", "شهادة اختصاص في طب الطوارئ", "الانتساب إلى نقابة الأطباء", "شهادة في الإنعاش المتقدّم", "الاستعداد للعمل في مناوبات نهارية وليلية"],
    },
  },
  "lab-tech": {
    en: {
      about: "You run tests on blood and other samples, and make sure that every result is right before it reaches the doctor.",
      duties: ["Receive and label samples", "Run tests and check their quality", "Report urgent results at once", "Look after the laboratory’s machines"],
      asks: ["Degree in laboratory sciences", "Licence to practise in Lebanon", "Careful, exact work", "Ready to work evenings"],
    },
    ar: {
      about: "إجراء فحوص الدم والعيّنات الأخرى، والتأكد من صحة كل نتيجة قبل وصولها إلى الطبيب.",
      duties: ["استلام العيّنات وترميزها", "إجراء الفحوص ومراقبة جودتها", "إبلاغ النتائج العاجلة فورًا", "العناية بأجهزة المختبر"],
      asks: ["إجازة في العلوم المخبرية", "إذن مزاولة المهنة في لبنان", "الدقّة في العمل", "الاستعداد للعمل مساءً"],
    },
  },
  admissions: {
    en: {
      about: "You welcome patients and visitors, open their files and guide them to the right place.",
      duties: ["Register patients and open their files", "Check insurance and approvals", "Answer questions in person and by phone", "Work with the wards on rooms and arrivals"],
      asks: ["University degree or equivalent", "Arabic and English, French is a plus", "Good computer skills", "Calm and kind with people", "Ready to work rotating shifts"],
    },
    ar: {
      about: "استقبال المرضى والزوّار، وفتح ملفاتهم، وإرشادهم إلى المكان المناسب.",
      duties: ["تسجيل المرضى وفتح ملفاتهم", "التحقق من التأمين والموافقات", "الإجابة عن الأسئلة حضوريًا وعبر الهاتف", "التنسيق مع الأقسام حول الغرف والدخول"],
      asks: ["شهادة جامعية أو ما يعادلها", "العربية والإنكليزية، وتُفضَّل الفرنسية", "إلمام جيد بالكمبيوتر", "الهدوء واللطف في التعامل", "الاستعداد للعمل في مناوبات متغيّرة"],
    },
  },
  midwife: {
    en: {
      about: "You stay with mothers through labour and birth, and look after them and their babies until they go home.",
      duties: ["Follow mothers during labour", "Assist at births with the doctor", "Care for mother and newborn", "Help with first feeding and care at home"],
      asks: ["Degree in midwifery", "Licence to practise in Lebanon", "Experience in a maternity ward is a plus", "Ready to work day and night shifts"],
    },
    ar: {
      about: "مرافقة الأمهات خلال المخاض والولادة، والعناية بهنّ وبأطفالهنّ حتى العودة إلى المنزل.",
      duties: ["متابعة الأمهات خلال المخاض", "المساعدة في الولادة مع الطبيب", "العناية بالأم والمولود", "المساعدة في الرضاعة الأولى والعناية المنزلية"],
      asks: ["إجازة في القبالة القانونية", "إذن مزاولة المهنة في لبنان", "تُفضَّل الخبرة في قسم الولادة", "الاستعداد للعمل في مناوبات نهارية وليلية"],
    },
  },
  biomedical: {
    en: {
      about: "You keep the hospital’s medical equipment safe, tested and ready for use.",
      duties: ["Inspect and test equipment on schedule", "Repair faults, or follow them up with suppliers", "Train staff to use equipment safely", "Keep maintenance records"],
      asks: ["Degree in biomedical engineering", "3 years in a hospital", "Good technical English", "Available on call"],
    },
    ar: {
      about: "إبقاء الأجهزة الطبية في المستشفى آمنة ومفحوصة وجاهزة للاستعمال.",
      duties: ["فحص الأجهزة واختبارها وفق جدول محدّد", "إصلاح الأعطال أو متابعتها مع المورّدين", "تدريب الموظفين على الاستعمال الآمن", "حفظ سجلات الصيانة"],
      asks: ["إجازة في الهندسة الطبية الحيوية", "3 سنوات من الخبرة في مستشفى", "إلمام جيد بالإنكليزية التقنية", "الاستعداد للمناوبة عند الطلب"],
    },
  },
  "radiology-tech": {
    en: {
      about: "You carry out CT and MRI scans, and help patients feel at ease before and during them.",
      duties: ["Prepare patients and explain the scan", "Carry out CT and MRI scans", "Follow radiation safety rules", "Send clear images to the radiologist"],
      asks: ["Degree in medical imaging", "Licence to practise in Lebanon", "CT or MRI experience", "Arabic, and good English or French"],
    },
    ar: {
      about: "إجراء صور الطبقي المحوري والرنين المغناطيسي، وطمأنة المرضى قبل التصوير وخلاله.",
      duties: ["تحضير المرضى وشرح التصوير لهم", "إجراء صور الطبقي المحوري والرنين المغناطيسي", "الالتزام بقواعد السلامة من الأشعة", "إرسال صور واضحة إلى طبيب الأشعة"],
      asks: ["إجازة في التصوير الطبي", "إذن مزاولة المهنة في لبنان", "خبرة في الطبقي المحوري أو الرنين المغناطيسي", "العربية، مع إلمام جيد بالإنكليزية أو الفرنسية"],
    },
  },
};
