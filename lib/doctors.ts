/**
 * Departments and doctors for the booking widget, taken from the hospital's
 * public directory (alrassoul.org/en/doctors and /ar/الأطباء, December 2026).
 * The English and Arabic directories are maintained separately and do not list
 * exactly the same doctors, so each language keeps its own list.
 * Departments with no listed doctor in either language are left out.
 */
export type Department = {
  en: string;
  ar: string;
  doctors: { en: string[]; ar: string[] };
};

const D = (en: string, ar: string, enDocs: string[], arDocs: string[]): Department => ({
  en,
  ar,
  doctors: { en: enDocs.map((n) => `Dr. ${n}`), ar: arDocs.map((n) => `د. ${n}`) },
});

export const DEPARTMENTS: Department[] = [
  {
    en: "Nutrition",
    ar: "التغذية",
    // dietitians: listed without the "Dr." title on the hospital site
    doctors: { en: [], ar: ["حوراء حلباوي", "نهى ناصر"] },
  },
  D("Ophthalmology", "العيون", ["Hasan Salam", "Moussa Shoaib", "Issam Hamade", "Mohammad Khalife"], ["علي الحكيم", "عصام حمادة", "حسن سلام", "علي الحاج", "موسى شعيب", "محمد خليفة"]),
  D("Ear, Nose and Throat", "أنف أذن حنجرة", ["Bassam Haisoun", "Hassan Chokor", "Hisham Al Moussawi", "Hsen Beydoun", "Mohammad Mansour"], ["محمد منصور", "بسام حيصون", "محمد شومان", "حسين بيضون", "هشام الموسوي"]),
  D("Neurology", "أعصاب", ["Ali Al Mokdad", "Jaafar Wazni", "Mohammad Baqer Dboub"], ["علي سريج", "جعفر وزني", "محمد باقر دبوق", "محمود يونس", "علي المقداد"]),
  D("Endocrinology", "غدد وسكري", ["Zainab Issa", "Ghassan Kdouh"], ["زينب عيسى", "غسان قدوح", "علي عيسى"]),
  D("Obstetrics and Gynecology", "نسائي وتوليد", ["Jamileh Shhab", "Norma Bazzi", "Faiza Ghanawi", "Thaira Olleik", "Rana Caracalla", "Hawraa Al Aaraj", "Lara Haidar", "Sabah Ismail"], ["نورما بزي", "فايزة غنوي", "صباح اسماعيل", "حوراء الأعرج", "عبير لطفي يوسف", "زهراء جابر", "ثائرة عليق", "عناية سليم"]),
  D("Pulmonary Diseases", "أمراض الرئة", ["Ali Raad", "Youssef Hakim", "Rana Zaarour"], ["بلال ضامن", "يوسف حكيم", "رنا زعرور", "علي رعد"]),
  D("Orthopedic Surgery", "جراحة العظم", ["Walid Chahin", "Mahmoud Daoun", "Firas Al Hajj", "Hsen Chahrour", "Haytham Al-Rifai", "Hisham Al Hasan"], ["هيثم الرفاعي", "هشام الحسن", "فراس الحاج", "محمود ضعون", "وليد شاهين"]),
  D("Urology", "جراحة المسالك البولية", ["Ali Al Khansa", "Mohammad Ali Noureddine", "Imad Shamas", "Ali Makki", "Khaled Obeid"], ["محمد علي نورالدين", "خالد عبيد", "علي الخنسا", "نبيل الحركة", "علي مكي"]),
  D("General Surgery", "جراحة عامة", ["Ali Al Harake", "Nadine Moslim", "Ali Assaf", "Hasan Shreim", "Hsen Haidar Ahmad", "Ali Hazimeh"], ["حسين حيدر احمد", "محمد السيد", "نادين مسلم", "علي الحركة", "حسن شريم", "محمد عواد", "علي هزيمة"]),
  D("Pediatrics", "أطفال", ["Taleb Jammal", "Kawthar Allamieddine", "Moustafa Ajjour", "Adnan Al Husseini", "Nada Ibrahim", "Rim Al Hajj"], ["طالب جمّال", "ريم الحاج", "علي شعيتاني", "ندى ابراهيم", "كوثر علامي الدين", "هناء عواضة", "مصطفى عجور"]),
  D("Rheumatology", "مفاصل", ["Kassem Al Arab"], ["قاسم العرب"]),
  D("Orthognathic Surgery", "جراحة الفك", ["Haidar Zalzali", "Mahmoud Assaf"], ["محمود عساف", "حيدر زلزلي"]),
  D("Gastrointestinal Diseases", "جهاز هضمي", ["Moslim Kanso", "Rola Hsen", "Zeina Berro", "Faten Hijazi", "Bilal Farhat"], ["عبد الله هزيمة", "حسن عكوش", "أكرم سعد", "زينة برو", "فاتن حجازي", "رولا حسين", "مسلم قانصو"]),
  D("Neurosurgery", "جراحة الأعصاب", ["Danial Abbass", "Mohammad Bayram", "Ahmad Awde"], ["احمد عودة", "دانيال عباس", "محمد بيرم"]),
  D("Electrocardiography", "كهرباء القلب", ["Hassan Mansour", "Ali Rabah"], ["علي رباح", "حسان منصور"]),
  D("Cardiac Surgery", "جراحة القلب والشرايين", ["Fouad Al Husseini", "Yehya Jassar", "Firas Al Ali", "Hassan Hussein"], ["يحيى جسّار", "فؤاد الحسيني", "حسن حسين", "فراس العلي", "محمد صعب"]),
  D("Cardiology", "أمراض القلب والشرايين", ["Mohammad Ismail", "Malek Moussa", "Malek Hamade", "Abbass Sleiman", "Imad Marji", "Mohammad Dbouk", "Sami Saad"], ["عماد مرجي", "محمد اسماعيل", "ياسر فاعور", "سامي سعد", "محمد حمية", "عباس سليمان", "مصطفى عليق", "زهراء ناصر الدين", "ناصر عودة", "مالك حمادة"]),
  D("Pediatric Cardiology", "أمراض القلب للأطفال", ["Dani Youssef", "Nasser Awde"], ["ناصر عودة", "داني يوسف"]),
  D("Cardiac Imaging", "تصوير القلب والشرايين", ["Moustafa Olleik", "Claudette Najjar"], ["كلوديت نجار", "مصطفى عليق"]),
  D("Dermatology", "أمراض الجلد", ["Ihsan Abbass", "Ali Al Moussawi", "Ghada Kassir", "Angela Yassine", "Bassam Al Sayegh"], ["انجلا ياسين", "إحسان عباس", "علي الموسوي", "بسام الصايغ"]),
  D("Hematology & Oncology", "دم وأورام", ["Mouin Fouani", "Ahmad Chahrour", "Wajih Saad"], ["احمد شحرور", "وجيه سعد", "معين فوعاني"]),
  D("Psychiatry", "طب نفسي", ["Nawal Hallal"], ["زينب بزي", "نوال حلّال", "حسين نحلة"]),
  D("Pediatric Hematology & Oncology", "دم وأورام أطفال", ["Mohammad Hammoud", "Nada Sbeity"], ["ندى سبيتي", "محمد حمود"]),
  D("Nephrology", "أمراض الكلى والضغط", ["Hsen Karnib", "Ali Bachir"], ["علي بشير", "حسين كرنيب"]),
  D("Infectious Diseases", "أمراض جرثومية", ["Hasan Rahhal", "Abbass Fadel", "Zouheir Kreidly"], ["عباس فاضل", "زهير كريدلي", "حسن رحّال", "آية عساف"]),
  D("Pediatric Gastroenterology", "جهاز هضمي أطفال", ["Ali Yassine"], ["علي ياسين"]),
  D("Pediatric Neurology", "أعصاب أطفال", ["Maher Lamaa"], ["ماهر لمع"]),
  D("Pediatric General Surgery", "جراحة عامة أطفال", ["Hasan Farhat", "Raad Raad"], ["حسن فرحات", "رعد رعد"]),
  D("Vascular Surgery", "جراحة الشرايين", ["Hasan Kanbar", "Ali Fawzi"], ["حسين أبو عباس", "علي فوزي", "حسن قنبر"]),
  D("Pediatric Endocrinology", "غدد وسكري أطفال", [], ["سناء سعدالدين"]),
];
