/**
 * TEST IMAGES — stand-in photos to preview the layout with real imagery.
 * Replace each path with RAH's own photography. Local files live in
 * public/images/; the two Unsplash photos (free licence) load from their CDN.
 */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=1600&q=75&auto=format&fit=crop`;

/**
 * RAH's own photos, first batch (14 Dec 2026, 8 of the 19 in design/image-brief.md).
 * Still owed: an upright emergency photo, 4 news photos, 2 Find a doctor photos,
 * 4 certificates, the contact entrance. Until they arrive, these 8 fill every slot.
 */
const R = {
  building: "/images/rah/hero-building.jpg",
  emergency: "/images/rah/hero-emergency.jpg",
  cathLab: "/images/rah/hero-cath-lab.jpg",
  cardiology: "/images/rah/service-cardiology.jpg",
  maternity: "/images/rah/service-maternity.jpg",
  diagnostics: "/images/rah/service-diagnostics.jpg",
  surgery: "/images/rah/service-surgery.jpg",
  team: "/images/rah/find-team.jpg",
};

/** Hero slider: one per slide (also the contact photo: the building) */
export const HERO_IMAGES = [R.building, R.emergency, R.cathLab];

/** Featured services: Emergency, Cardiology, Maternity, Diagnostics, Surgery — one photo each */
export const SERVICE_IMAGES = [R.emergency, R.cardiology, R.maternity, R.diagnostics, R.surgery];

/** Latest news: one per story (cardiac rehab, emergency, sleep and heart podcast, neonatal unit). No pregnancy (belly) photos. */
export const NEWS_IMAGES = [R.team, R.emergency, R.cardiology, R.maternity];

/** Find a doctor: the large frame, then the small one */
export const FIND_IMAGES = [R.team, R.cardiology];

/**
 * Achievements: one sample certificate per entry (465 × 659), so the swap
 * between them can be judged. Generic, marked "sample", no real body's branding.
 */
export const CERTIFICATE_IMAGES = [1, 2, 3, 4].map((n) => `/images/test/cert-${n}.svg`);

/** Stand-ins the inner pages still use, until RAH's own photos cover them too. */
const T = {
  hospital: "/images/hospital-photo.webp",
  emergency: "/images/test/emergency.jpg",
  room: "/images/test/room.jpg",
  surgery: "/images/test/surgery.jpg",
  newborn: unsplash("1626296420799-bea4a6be3eca"), // a sleeping newborn in a knit cap
  scanner: unsplash("1666214280352-db292c05fd80"), // a scanner room
};

/** About us stand-ins (Unsplash, free licence), each checked to load and to show what it stands for. */
const A = {
  lobby: unsplash("1519494026892-80bbd2d6fd0d"), // a bright reception hall
  elderCare: unsplash("1631217868264-e5b90bb7e133"), // a doctor talking with an older patient
  ward: unsplash("1538108149393-fbbd81895907"), // a ward with beds
  bedside: unsplash("1581056771107-24ca5f033842"), // a doctor at a patient's bedside
  nurse: unsplash("1622253692010-333f2da6031d"), // a smiling nurse in scrubs
  screen: unsplash("1666214280391-8ff5bd3c0bf0"), // a doctor and patient reading a screen
  lab: unsplash("1579154204601-01588f351e67"), // a laboratory
  hands: unsplash("1584515933487-779824d29309"), // hands held in care
  surgeons: unsplash("1504813184591-01572f98c85f"), // a surgical team
  redStethoscope: unsplash("1532938911079-1b06ac7ceec7"), // a doctor with a red stethoscope
  pressure: unsplash("1631815588090-d4bfec5b1ccb"), // a blood-pressure check
  pharmacist: unsplash("1580281657527-47f249e8f4df"), // a pharmacist at the shelves
  labCoat: unsplash("1527613426441-4da17471b66d"), // a lab scientist in gloves and mask
  director: unsplash("1612531386530-97286d97c2d2"), // a doctor, arms crossed (stands in for the director)
  theatre: unsplash("1551601651-2a8555f1a136"), // surgery under theatre lights
  emptyTheatre: unsplash("1551076805-e1869033e561"), // an operating theatre, empty
};

export const ABOUT_IMAGES = {
  /** the photo behind the page's banner */
  banner: T.hospital,
  overview: { story: A.lobby, storySmall: A.bedside, director: A.director },
  mission: [A.bedside, A.screen],
  numbers: { glance: [A.lab, A.emptyTheatre], people: A.surgeons },
  /** The Heart Center's spaces, one each: the team, the cath labs, the cardiac theatre, the cardiac care unit */
  heart: { center: [R.team, R.cathLab, A.theatre, A.ward] },
  /** Patient safety goals, one each: identification, communication, medicines, surgery, infection, falls */
  quality: [A.bedside, A.screen, A.pharmacist, A.theatre, A.labCoat, A.elderCare],
};

/** Where a stand-in's subject sits, for photos whose subject is off-centre (CSS object-position). */
export const FOCUS: Record<string, string> = {
  [A.bedside]: "58% 40%",
  [A.redStethoscope]: "80% 50%",
  [A.nurse]: "50% 14%",
  [R.building]: "60% 50%", // the sign and logo, right of centre
  [R.emergency]: "75% 50%", // the staff behind the desk, right of centre
  [R.maternity]: "50% 30%", // the nurse's face and the baby
  [R.team]: "50% 40%", // the monitor and the team below it
};

/**
 * Departments page: the banner, then one photo per department, each showing
 * what it stands for and none used twice on the page (L-031).
 */
export const DEPARTMENT_IMAGES = {
  banner: A.emptyTheatre,
  emergency: T.emergency,
  outpatient: A.screen,
  pediatrics: unsplash("1632053002928-1919605ee6f7"), // a doctor with a mother and her baby
  obstetrics: unsplash("1555252333-9f8e92e65df9"), // a newborn's feet in a white blanket: no face under the banner's title
  neonatal: T.newborn,
  "intensive-care": unsplash("1688565631550-ff8aa569f71a"), // a doctor reading a bedside monitor
  operations: T.surgery,
  transplant: unsplash("1640876777002-badf6aee5bcc"), // surgeons under theatre lights
  imaging: T.scanner,
  laboratory: A.lab,
  diagnostics: unsplash("1784864535284-fc27093e5863"), // an endoscope and its screen
  dialysis: unsplash("1742436598939-f5cd30ba7827"), // a dialysis machine beside its chair
  physiotherapy: unsplash("1649751361457-01d3a696c7e6"), // a therapist working on a patient's leg
  hospitalization: A.ward,
} as const;
/**
 * The department cards: one object on a plain ground per department, chosen on
 * magnific.com (formerly Freepik; none of them AI-made). Stand-ins at the size
 * the site itself shows (740 px): its free licence asks for a credit line, and
 * the full-size files come with an account there.
 * `flip` turns a picture whose object is on the right, so that the object is on
 * the side reading starts from; `zoom` draws the object closer to its side.
 * All of them have a light ground, so the cards read as one set.
 */
const magnific = (name: string) => `https://img.magnific.com/free-photo/${name}.jpg?w=740&q=80`;
export type CardPicture = { src: string; flip?: boolean; zoom?: number; at?: string };
export const DEPARTMENT_CARDS: Record<Exclude<keyof typeof DEPARTMENT_IMAGES, "banner">, CardPicture> = {
  emergency: { src: magnific("bandages-cotton-bud-sticking-plaster-sterile-gauze-syringe-white-background_23-2147883682"), flip: true, at: "50% 62%" },
  outpatient: { src: magnific("medical-stethoscope-white_53876-95353"), zoom: 1.12, at: "50% 40%" },
  pediatrics: { src: magnific("teddy-bear-lies-alone-snow_169016-18101"), flip: true, zoom: 1.32 },
  obstetrics: { src: magnific("baby-clothes_1220-4292"), at: "50% 60%" },
  neonatal: { src: magnific("baby-elementson-light-blue-background_1220-4300"), flip: true, at: "50% 40%" },
  "intensive-care": { src: magnific("coronarius-patient-with-pulse-oximeter_53876-160579") },
  operations: { src: magnific("handsome-young-doctor-portrait_1328-3153"), zoom: 1.4 },
  transplant: { src: magnific("world-mental-health-day-doctor-s-hand-holding-green-ribbon_1150-28338"), at: "50% 45%" },
  imaging: { src: magnific("doctor-holding-by-hands-scan-after-ultrasound-diagnostic_7502-9564"), flip: true, zoom: 1.12, at: "50% 38%" },
  laboratory: { src: magnific("minimalistic-science-banner-with-sample_23-2149431086") },
  diagnostics: { src: magnific("top-view-tensiometer-checking-blood-pressure_23-2150456099") },
  dialysis: { src: magnific("small-syringe-with-brown-liquid-gray-surface_114579-75359"), flip: true, zoom: 1.6 },
  physiotherapy: { src: magnific("fitness-equipment-objects-arrangement_23-2149089401"), flip: true, at: "50% 8%" },
  hospitalization: { src: magnific("pillow-bed_1203-3055") },
};
/** Which part of the photo a department's card shows, where the middle is not the best of it. */
export const DEPARTMENT_FOCUS: Record<string, string> = { pediatrics: "50% 12%", neonatal: "50% 0%", "intensive-care": "50% 30%" };
/** The same on the department's own page, which shows the top of the photo unless it is listed here. */
export const OPENING_FOCUS: Record<string, string> = { transplant: "50% 50%", dialysis: "50% 55%", diagnostics: "50% 50%" };

/**
 * Find a doctor: a doctor cut out of her photo's plain wall. The photo itself
 * is 1600 × 1067; `outline` is her edge on it, and `box` the part shown.
 * A stand-in (Unsplash, free licence): she is not one of the hospital's doctors.
 */
export const FIND_DOCTOR = {
  src: "https://images.unsplash.com/photo-1659353888906-adb3e0041693?w=1600&q=80&auto=format",
  box: "396 56 668 960",
  outline:
    "M735 64L718 65L703 64.5L694 67L683.5 72L670.5 81L659 91L646.5 105L636 121L629 139L627 150.5L627 156L628.5 172L627 182L628 193L620 217L620 223L622 236L619.5 242L617 261L613 275L611.5 289L609 298L603.5 333L596 359L592.5 375L577 414L572.5 432L571 434L566 437L558 439.5L554 439.5L547 437L543 438L532.5 445L523 453.5L495 470.5L492 475L491.5 484L490 488L463 527L458 536.5L455 544.5L453 557L452.5 586L451.5 594L445 611.5L434 650L426 670L422 682.5L415 712L410.5 751L401.5 785L400 794.5L399.5 806L403 828L408 848L413 864L416 870.5L421 876.5L431.5 887L452.5 903L478 920.5L480.5 923L481 926L479.5 933L464 970.5L444 1023.5L432 1060.5L431 1067L1013 1067L1012 1060L999 1019L979 965L978 961L979.5 958L982 955.5L1018 930L1033.5 917L1038.5 910L1043.5 896L1044.5 879L1050 847L1058 818L1059 810L1059 796L1056.5 755L1056 713L1055 692L1051.5 670L1043 636L1033.5 603L1017.5 556L1012 543L1005 522.5L1001 513.5L997 507L986 493L985.5 485L984 481L976.5 473L965.5 464L959.5 457L945 446L934.5 443L914 442.5L910 440L907 436L905 422L902 412L900 401L896 391L895 382L891 375L889 367L889 355L887.5 352L883.5 349L882.5 347L882.5 340L879.5 332L877.5 321L875 313L873 299L862.5 256L861.5 243L857 226L854.5 220L854 210L849.5 199L846.5 185L842.5 164L841 147L838.5 136L835 128L832 120L826 111L820 102L814 94L807 87L800 81L793 76L786 72L778 69L770 67L762 65.5Z",
};

/**
 * Media pages: one photo per story and per film, each showing what the item is
 * about, and none used for two items (L-031). A story or film keeps its photo
 * on every Media page it appears on. Podcast episodes are set in type, and the podcast's cover is drawn from the brand's own elements.
 */
export const MEDIA_IMAGES = {
  banner: {
    overview: A.surgeons,
    news: A.surgeons,
    articles: A.labCoat,
    videos: A.hands,
    podcasts: A.bedside,
  },
  news: {
    "emergency-expands": T.emergency,
    "blood-pressure-saturdays": A.pressure,
    "safety-accreditation": A.screen,
    "cardiac-rehab-unit": T.room,
    "mri-scanner": T.scanner,
    "nursing-week": A.nurse,
    "nicu-cots": T.newborn,
    "world-heart-day": A.redStethoscope,
    "cardiology-conference": A.lobby,
    "blood-drive": A.lab,
    "day-surgery-milestone": T.surgery,
    "pharmacy-24h": A.pharmacist,
  } as Record<string, string>,
  /** The articles on the Media page, in RAH's own photos. */
  articles: {
    "door-to-balloon": R.cathLab,
    "triage-study": R.emergency,
    "neonatal-jaundice": R.maternity,
    // The rest show on the doctors' pages, three at a time.
    "valve-procedure": R.cardiology,
    "low-dose-ct": R.diagnostics,
    "surgical-checklist": R.surgery,
    "sepsis-bundle": DEPARTMENT_IMAGES["intensive-care"],
    "anaemia-pregnancy": A.lab,
    "diabetes-clinic": unsplash("1512621776951-a57141f2eefd"), // a bowl of vegetables
  } as Record<string, string>,
  /** The blog, in RAH's own photos too. */
  blogs: {
    "questions-for-your-doctor": R.diagnostics,
    "caring-at-home": R.cardiology,
    "night-shift": R.team,
    "first-time-visitor": R.building,
  } as Record<string, string>,
};

/** Health topics: one photo each, none of them shown elsewhere on the Media page. `at` is the part to keep in view. */
export const TOPIC_IMAGES: Record<string, { src: string; at?: string }> = {
  heart: { src: unsplash("1530026405186-ed1f139313f8"), at: "50% 40%" }, // a model of the heart
  diabetes: { src: unsplash("1512621776951-a57141f2eefd") }, // a bowl of vegetables
  children: { src: DEPARTMENT_IMAGES.pediatrics, at: "50% 20%" },
  women: { src: A.elderCare, at: "50% 20%" },
  emergency: { src: unsplash("1554734867-bf3c00a49371"), at: "80% 60%" }, // an ambulance on its way
  surgery: { src: A.theatre, at: "50% 60%" },
  medicines: { src: A.pharmacist, at: "50% 30%" },
  back: { src: DEPARTMENT_IMAGES.physiotherapy, at: "50% 30%" },
  tests: { src: unsplash("1530497610245-94d3c16cda28"), at: "50% 26%" }, // an X-ray of a hand
  carers: { src: A.hands },
};

/** Stand-in clips for the Videos page, streamed from Mixkit, each with its own first frame, until RAH's films arrive. */
const clip = (id: number) => ({ src: `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`, still: `https://assets.mixkit.co/videos/${id}/${id}-thumb-720-0.jpg` });
export const TEST_CLIPS: Record<string, { src: string; still: string }> = {
  "inside-nicu": clip(4753),
  "before-surgery": clip(29933),
  "heart-attack-signs": clip(49226),
  "mri-prep": clip(22934),
  "diabetes-habits": clip(5820),
  "emergency-day": clip(4766),
  "safe-theatre": clip(33774),
  "icu-visit": clip(6415),
};

/** The height of each upright blog photo that shows in a wide crop. */
export const BLOG_FOCUS: Record<string, string> = {
  "questions-for-your-doctor": "54%",
  "caring-at-home": "24%",
  "night-shift": "48%",
  "first-time-visitor": "70%",
};

/** Achievements page: the banner, then one photo per achievement (L-031). The brand guide asks for RAH's own photos here, not stock. */
export const ACHIEVEMENT_IMAGES = {
  banner: A.surgeons,
  items: {
    "patient-safety": A.screen,
    valve: A.theatre,
    "infection-control": A.labCoat,
    nursing: A.nurse,
    laboratory: A.lab,
    triage: T.emergency,
    renewal: T.hospital,
    green: A.lobby,
    "heart-attack": A.pressure,
    "hybrid-theatre": A.emptyTheatre,
    newborn: T.newborn,
    "low-dose": T.scanner,
    keyhole: T.surgery,
    experience: A.elderCare,
    "home-care": A.bedside,
    pharmacy: A.pharmacist,
  } as Record<string, string>,
};

/** Contact and Careers pages: the banners (hands held in care; a surgical team looking down at you). */
export const CONTACT_BANNER = A.hands;
export const CAREERS_BANNER = unsplash("1579684385127-1ef15d508118");

/** Careers: the team beside the four reasons, then one photo per open position. */
export const CAREERS_TEAM = unsplash("1685022036532-ea7e3b114578"); // two colleagues in white coats, arms crossed, smiling
export const CAREERS_IMAGES: Record<string, string> = {
  "icu-nurse": unsplash("1622253694238-3b22139576c6"), // a man in blue scrubs, smiling
  pharmacist: unsplash("1576091358783-a212ec293ff3"), // a pharmacist showing a customer their medicine
  "er-physician": T.emergency,
  "lab-tech": unsplash("1760074032600-36943c264fbf"), // two scientists at the bench
  admissions: unsplash("1691934286085-70d08eecebd7"), // a woman at a desk and computer
  midwife: T.newborn,
  biomedical: unsplash("1580983218765-f663bec07b37"), // a woman smiling, setting up a machine
  "radiology-tech": T.scanner,
};
/** Which part of a position's photo is shown when the position is opened. */
export const CAREERS_FOCUS: Record<string, string> = { "icu-nurse": "50% 0%", "lab-tech": "50% 46%", midwife: "50% 40%", pharmacist: "70% 30%", biomedical: "100% 50%" };

/** Patient portal: the hospital, beside the log-in (the banner's photo; FOCUS there is the whole building). */
export const PORTAL_PHOTO = T.hospital;

/**
 * One portrait per doctor, in the order of lib/ourDoctors.ts,
 * no face used twice, and none that the About page uses for someone else. Stand-ins (Unsplash, free licence), checked to load; the
 * third shows a small logo on the scrubs. Replace with the hospital's own portraits.
 */
export const DOCTOR_IMAGES = [
  unsplash("1643297654416-05795d62e39c"), // a smiling woman in a white coat, holding a stethoscope
  unsplash("1559839734-2b71ea197ec2"), // a woman in a white coat, outdoors
  unsplash("1594824476967-48c8b964273f"), // a woman in teal scrubs, arms crossed
  unsplash("1582750433449-648ed127bb54"), // a man in a white coat and a mask
  unsplash("1651008376811-b90baee60c1f"), // a woman in a white suit with a stethoscope
  unsplash("1622902046580-2b47f47f5471"), // a young man in a white coat, arms crossed
  unsplash("1614608682850-e0d6ed316d47"), // a woman in a white coat with a stethoscope
  unsplash("1645066928295-2506defde470"), // a man in a white coat with a clipboard
];

/** Portraits taken from further away, brought closer so every doctor's face is about the same size: how much, and which side of the photo it is. */
export const DOCTOR_ZOOM: Record<string, { zoom: number; from: string }> = {
  [DOCTOR_IMAGES[4]]: { zoom: 1.4, from: "26%" },
  [DOCTOR_IMAGES[5]]: { zoom: 1.6, from: "27%" },
  [DOCTOR_IMAGES[7]]: { zoom: 2, from: "61%" },
};

/**
 * Each portrait's person, cut out of the photo to stand on their own page's
 * opening (components/doctors/Info.tsx): the photo's height at 1600 wide, the
 * part of it shown, and the outline. A doctor without one stands as the plain
 * figure, so a real portrait can come in with or without its background.
 */
export type Cut = { h: number; box: string; outline: string };
export const DOCTOR_CUTS: Record<string, Cut> = {
  [DOCTOR_IMAGES[0]]: {
    h: 1680,
    box: "380 240 880 1300",
    outline:
      "M797 267L829 267L864 282L873 289L886 312L917 349L936 364L962 376L967 383L981 427L994 510L998 552L998 610L994 626L1003 678L1028 692L1123 751L1145 781L1151 813L1165 835L1183 893L1199 981L1215 1031L1219 1053L1241 1111L1250 1160L1248 1170L1240 1182L1230 1208L1197 1245L1167 1263L1140 1268L1114 1268L1108 1272L1137 1375L1152 1458L1152 1562L1158 1616L1153 1647L1141 1675L1130 1680L798 1680L462 1680L457 1677L457 1651L449 1635L446 1622L446 1588L443 1563L439 1555L413 1537L410 1530L409 1523L443 1355L473 1237L485 1208L485 1190L482 1183L455 1171L395 1109L386 1096L378 1080L372 1050L375 1029L393 995L408 920L421 835L449 761L455 721L465 695L482 672L488 652L504 650L534 628L544 624L558 610L570 584L608 534L622 498L626 495L635 495L642 442L647 425L653 411L672 404L677 401L685 375L701 343L711 333L733 315L745 295L757 283L769 277L795 267Z",
  },
  [DOCTOR_IMAGES[1]]: {
    h: 1066,
    box: "380 66 810 1000",
    outline:
      "M777 75L792 76L806 88L825 99L855 129L873 141L888 162L906 192L927 243L930 288L911 369L893 407L868 432L857 457L848 488L848 506L850 514L871 539L892 554L928 572L996 596L1021 613L1054 646L1067 675L1085 731L1103 771L1110 802L1119 865L1153 967L1179 1021L1187 1061L1186 1065L1182 1066L806 1066L392 1066L388 1062L386 1052L382 966L382 922L387 839L431 695L448 668L460 632L477 623L505 597L525 587L561 573L578 562L599 553L610 546L630 540L665 513L671 503L673 487L665 467L661 443L650 418L631 401L608 340L604 316L604 286L611 229L617 215L628 192L645 167L673 139L692 126L730 106L746 90L764 84L776 76Z",
  },
  [DOCTOR_IMAGES[2]]: {
    h: 2400,
    box: "200 200 1240 1700",
    outline:
      "M723 215L747 217L783 227L797 235L804 250L815 261L826 280L854 316L880 370L906 398L942 462L969 489L985 515L1018 546L1023 562L1018 562L1011 557L1009 561L1015 581L1033 607L1029 643L1033 651L1049 663L1059 677L1059 697L1064 710L1059 722L1066 732L1070 746L1065 769L1057 785L1056 794L1061 807L1073 815L1075 819L1073 853L1087 865L1091 873L1098 892L1108 900L1099 909L1097 921L1100 923L1104 922L1112 912L1116 913L1115 925L1105 944L1115 945L1121 949L1135 977L1136 994L1149 1011L1164 1018L1175 1027L1181 1039L1182 1058L1178 1074L1157 1094L1159 1101L1180 1115L1166 1125L1166 1130L1169 1135L1201 1150L1196 1156L1180 1162L1180 1172L1200 1194L1214 1222L1235 1251L1245 1257L1252 1272L1273 1299L1313 1317L1317 1325L1318 1340L1321 1343L1334 1348L1340 1354L1344 1378L1390 1434L1403 1461L1419 1505L1428 1560L1428 1604L1425 1619L1413 1643L1404 1650L1393 1655L1353 1657L1262 1678L1230 1682L1196 1680L1135 1667L1129 1669L1128 1682L1138 1742L1149 1805L1157 1819L1159 1835L1165 1849L1178 1946L1202 2082L1214 2196L1224 2240L1228 2358L1237 2397L1232 2400L1010 2400L350 2400L346 2396L346 2388L352 2342L353 2305L312 2250L306 2226L310 2208L356 2140L359 2113L369 2095L370 2084L362 2048L362 2016L369 1985L379 1961L395 1907L396 1866L394 1842L401 1801L408 1782L419 1773L425 1761L428 1732L419 1709L408 1694L401 1679L379 1597L375 1549L367 1527L351 1499L348 1478L340 1470L316 1462L300 1452L293 1441L270 1312L259 1277L256 1238L248 1090L253 1059L267 1036L252 1022L241 1019L231 1001L228 974L233 945L219 919L218 896L220 878L233 869L233 854L242 850L247 843L251 835L253 811L257 799L260 797L275 801L283 791L296 788L308 778L323 775L327 773L327 757L322 746L324 738L343 723L353 710L350 694L351 681L346 656L350 652L366 646L376 638L380 606L375 581L399 565L401 559L402 548L418 536L420 528L419 505L421 501L432 494L439 479L440 440L446 416L493 353L516 330L543 285L557 271L576 258L627 235L656 228L687 229L711 217L721 215Z",
  },
  [DOCTOR_IMAGES[3]]: {
    h: 2400,
    box: "0 480 1600 1660",
    outline:
      "M797 495L818 494L887 501L913 513L931 515L975 527L1006 542L1041 563L1063 589L1085 605L1104 648L1117 661L1129 681L1135 695L1139 719L1153 755L1156 778L1156 826L1168 888L1166 916L1159 941L1157 969L1168 1000L1168 1038L1163 1067L1153 1093L1150 1136L1152 1154L1160 1188L1153 1205L1139 1215L1137 1219L1130 1252L1127 1309L1123 1317L1109 1327L1103 1337L1091 1383L1077 1411L1077 1421L1085 1439L1087 1455L1092 1466L1099 1475L1113 1485L1125 1501L1137 1509L1152 1528L1179 1541L1241 1551L1283 1567L1316 1592L1379 1627L1419 1641L1449 1645L1463 1653L1472 1666L1483 1689L1501 1721L1540 1812L1552 1824L1570 1830L1576 1836L1600 1928L1600 2394L1598 2398L1594 2400L772 2400L6 2400L2 2398L0 2394L0 1702L2 1693L22 1694L30 1692L48 1680L74 1668L116 1638L265 1557L331 1529L379 1507L428 1486L475 1445L501 1407L530 1382L545 1291L558 1270L560 1260L558 1252L547 1239L539 1195L533 1175L513 1133L513 1109L501 1103L498 1088L479 1057L478 1048L483 1031L483 1023L467 989L458 974L445 935L434 874L438 792L436 754L439 737L459 693L464 672L478 654L493 615L512 592L517 575L521 571L535 567L546 566L563 559L587 555L597 541L605 537L635 523L667 513L715 511L725 507L747 505L767 497L779 499L795 495Z",
  },
  [DOCTOR_IMAGES[4]]: {
    h: 2400,
    box: "110 290 1120 1400",
    outline:
      "M659 309L685 311L705 321L766 346L795 365L813 383L828 404L839 425L855 481L858 502L859 547L857 567L867 587L861 619L853 637L850 650L856 672L855 683L860 694L873 709L874 738L889 749L893 755L893 759L886 774L890 777L896 771L899 773L899 807L907 823L910 842L918 850L935 859L993 871L1021 881L1035 891L1049 917L1057 959L1071 999L1076 1024L1078 1132L1080 1144L1070 1242L1061 1287L1043 1351L1015 1415L1013 1427L1009 1437L1014 1458L1010 1520L1013 1527L1026 1534L1034 1576L1037 1585L1088 1624L1155 1667L1163 1675L1169 1687L1169 1693L1164 1696L1130 1704L726 1704L252 1704L229 1697L225 1691L220 1670L212 1660L210 1654L214 1608L221 1579L221 1567L213 1553L190 1528L159 1465L149 1449L148 1428L134 1340L130 1286L132 1208L140 1116L159 1009L175 953L185 895L191 883L218 840L223 839L232 844L237 845L257 829L270 826L285 817L310 810L327 799L340 778L345 765L362 754L361 735L365 729L377 721L377 697L396 686L395 663L413 653L415 647L413 627L433 615L434 592L453 579L455 563L457 557L476 546L477 531L487 513L488 490L495 439L505 419L518 398L527 385L555 357L573 345L590 324L605 319L645 315L657 309Z",
  },
  [DOCTOR_IMAGES[5]]: {
    h: 2400,
    box: "320 310 860 1390",
    outline:
      "M671 343L690 342L719 347L734 354L750 368L762 372L779 385L805 429L804 444L810 464L810 506L806 544L807 599L804 606L795 617L790 630L781 645L783 681L776 700L763 717L762 728L766 748L755 775L754 784L756 792L790 836L800 856L873 879L905 893L913 897L925 911L990 1000L1009 1033L1031 1053L1067 1101L1092 1126L1119 1187L1148 1290L1145 1313L1137 1333L1131 1345L1123 1349L1115 1353L1060 1360L1022 1358L978 1360L971 1365L968 1382L970 1396L964 1430L964 1454L970 1516L976 1556L983 1575L985 1605L991 1619L995 1663L1013 1725L1020 1772L1020 1826L1016 1914L1009 1931L1001 1945L979 1961L972 1970L961 2001L954 2036L932 2174L912 2336L902 2396L896 2400L806 2400L472 2400L467 2397L475 2369L476 2346L465 2315L460 2282L451 2157L430 2058L423 2005L416 1994L411 1979L410 1958L422 1828L444 1690L452 1650L456 1594L472 1474L455 1431L455 1421L461 1409L455 1397L456 1374L454 1358L445 1327L415 1273L391 1221L359 1167L349 1143L346 1128L346 1086L340 1022L340 992L343 963L357 925L369 907L411 879L420 860L431 845L458 828L501 807L527 771L539 761L547 739L548 734L541 697L525 671L526 666L537 659L538 652L525 595L518 584L509 557L504 522L504 492L517 443L532 412L549 397L560 384L564 376L587 347L656 346L669 343Z",
  },
  [DOCTOR_IMAGES[6]]: {
    h: 2470,
    box: "340 90 1200 1660",
    outline:
      "M825 113L858 112L896 116L930 116L957 121L983 133L1021 157L1057 189L1076 216L1093 249L1118 328L1131 431L1136 438L1154 444L1158 448L1161 461L1153 487L1159 499L1161 513L1191 553L1205 579L1229 637L1244 732L1244 794L1246 806L1242 840L1246 864L1244 880L1245 893L1249 901L1283 931L1339 971L1358 990L1360 1030L1373 1097L1379 1109L1388 1116L1411 1159L1421 1189L1429 1239L1449 1275L1457 1293L1461 1315L1473 1341L1482 1428L1494 1492L1490 1562L1504 1630L1510 1684L1510 1710L1506 1732L1489 1803L1493 1825L1513 1885L1516 1912L1516 1934L1507 1985L1502 1996L1483 2023L1469 2059L1459 2079L1427 2135L1419 2157L1424 2176L1415 2207L1387 2265L1373 2287L1370 2296L1376 2344L1376 2380L1389 2467L1384 2470L966 2470L397 2469L395 2467L396 2424L400 2394L398 2380L400 2362L396 2338L387 2309L384 2288L382 2254L384 2242L384 2068L396 1984L399 1851L390 1754L378 1664L368 1528L370 1474L382 1408L390 1384L378 1350L381 1317L393 1287L397 1279L410 1268L427 1259L453 1221L479 1199L487 1185L492 1168L521 1001L527 981L538 956L547 946L554 947L559 945L591 901L618 892L641 875L645 863L661 851L664 844L664 822L655 787L616 716L594 688L587 671L587 623L567 571L560 534L556 486L552 466L552 444L548 408L542 380L544 370L559 331L563 283L566 274L571 267L603 251L647 199L669 179L692 164L735 139L767 125L823 113Z",
  },
  [DOCTOR_IMAGES[7]]: {
    h: 2450,
    box: "570 280 640 1204",
    outline:
      "M873 299L917 303L943 313L977 339L992 364L994 372L994 410L991 445L995 465L995 473L978 514L973 519L961 519L959 523L954 548L955 579L957 585L973 597L995 627L1054 658L1082 676L1093 689L1124 710L1142 758L1159 787L1166 872L1176 930L1174 950L1184 1014L1178 1036L1179 1053L1172 1068L1165 1075L1159 1085L1144 1090L1129 1105L1121 1119L1117 1137L1097 1145L1093 1151L1094 1170L1091 1187L1096 1224L1100 1294L1098 1334L1100 1404L1106 1432L1105 1447L1094 1484L1089 1489L1064 1496L890 1496L692 1496L669 1491L662 1486L657 1451L650 1440L649 1433L658 1364L658 1334L670 1222L670 1160L667 1141L661 1129L647 1119L631 1095L601 1075L589 1053L578 1024L579 1001L587 983L593 951L601 931L610 880L619 841L633 805L661 709L670 688L682 676L697 669L792 628L807 617L817 601L830 590L832 568L827 541L820 522L807 513L803 507L791 471L790 458L796 442L797 435L791 417L790 396L795 363L819 323L846 306L871 299Z",
  },
};
