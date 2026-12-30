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

/** Find a doctor: the large frame, then the small one */
export const FIND_IMAGES = [R.team, R.cardiology];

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
/** Which part of its photo a department's own page shows: the top, unless it is listed here. */
export const OPENING_FOCUS: Record<string, string> = { transplant: "50% 50%", dialysis: "50% 55%", diagnostics: "50% 50%" };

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

/** One stand-in still per video, until the hospital's films arrive. */
export const VIDEO_STILLS: Record<string, string> = {
  "before-surgery": SERVICE_IMAGES[4],
  "inside-nicu": DEPARTMENT_IMAGES.neonatal,
  "heart-attack-signs": MEDIA_IMAGES.news["world-heart-day"],
  "mri-prep": SERVICE_IMAGES[3],
  "emergency-day": TOPIC_IMAGES.emergency.src,
  "diabetes-habits": TOPIC_IMAGES.diabetes.src,
  "safe-theatre": DEPARTMENT_IMAGES.transplant,
  "icu-visit": DEPARTMENT_IMAGES["intensive-care"],
};
/** One stand-in photo per article. */
export const ARTICLE_PHOTOS: Record<string, string> = {
  ...MEDIA_IMAGES.articles,
  "low-dose-ct": SERVICE_IMAGES[3],
  "diabetes-clinic": DEPARTMENT_IMAGES.outpatient,
  "valve-procedure": DEPARTMENT_IMAGES.transplant,
  "surgical-checklist": SERVICE_IMAGES[4],
  "sepsis-bundle": DEPARTMENT_IMAGES["intensive-care"],
  "anaemia-pregnancy": TOPIC_IMAGES.women.src,
};

/** Each leaflet's cover, also the photo of its page. */
export const LEAFLET_IMAGES: Record<string, string> = {
  "before-surgery": SERVICE_IMAGES[4],
  "living-with-diabetes": TOPIC_IMAGES.diabetes.src,
  "your-medicines": MEDIA_IMAGES.news["pharmacy-24h"],
  "heart-at-home": TOPIC_IMAGES.heart.src,
  "childhood-vaccines": DEPARTMENT_IMAGES.pediatrics,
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
    transplant: DEPARTMENT_IMAGES.transplant,
    "patient-safety": A.screen,
    valve: A.theatre,
    "infection-control": A.labCoat,
    nursing: A.nurse,
    laboratory: A.lab,
    triage: T.emergency,
    renewal: R.team,
    green: A.lobby,
    "heart-attack": A.pressure,
    "hybrid-theatre": A.emptyTheatre,
    newborn: T.newborn,
    "low-dose": T.scanner,
    keyhole: T.surgery,
    experience: A.elderCare,
    "home-care": A.bedside,
  } as Record<string, string>,
};

/** Home's latest news, one per entry in order. None of them is in Find care, which follows. */
export const NEWS_IMAGES = [
  { src: MEDIA_IMAGES.news["cardiac-rehab-unit"], at: "50% 50%" },
  { src: T.emergency, at: "42% 50%" },
  { src: TOPIC_IMAGES.heart.src, at: "50% 40%" }, // a model of the heart
  { src: R.maternity, at: FOCUS[R.maternity] },
];

/** Home's latest achievements, one per entry in order, wide enough to fill the screen. `at` is the part kept in view. */
const wide = (src: string) => src.replace("w=1600", "w=2400");
export const HOME_ACHIEVEMENT_IMAGES = [
  { src: wide(ACHIEVEMENT_IMAGES.items.valve), at: "50% 42%" },
  { src: wide(DEPARTMENT_IMAGES["intensive-care"]), at: "50% 40%" }, // a nurse checking a patient's monitor
  { src: wide(A.hands), at: "50% 50%" }, // hands held in care: no badge from another hospital in view
  { src: R.emergency, at: "75% 50%" },
];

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
 * Each portrait's person cut out of the photo, from the hair to a flat edge at
 * the waist, to stand in their own page's opening (components/doctors/Hero.tsx).
 * `near` brings those taken from further away closer, so the faces are about one size.
 * A doctor without one gets the opening without a figure.
 */
export const DOCTOR_CUTS: Record<string, { src: string; w: number; h: number; near: number }> = Object.fromEntries(
  [
    [975, 1408, 1.1],
    [1145, 1424, 1],
    [1049, 1441, 1],
    [1395, 1458, 1],
    [1086, 1424, 1.1],
    [842, 1411, 1.15],
    [999, 1431, 1],
    [726, 1412, 1.4],
  ].map(([w, h, near], i) => [DOCTOR_IMAGES[i], { src: `/images/test/doctors/${i}.webp`, w, h, near }]),
);

/** One stand-in photo per episode, by number. */
export const EPISODE_IMAGES: Record<number, string> = {
  14: DOCTOR_IMAGES[1],
  13: DEPARTMENT_IMAGES.pediatrics,
  12: DOCTOR_IMAGES[6],
  11: DEPARTMENT_IMAGES.physiotherapy,
  10: DOCTOR_IMAGES[5],
  9: DOCTOR_IMAGES[2],
  8: MEDIA_IMAGES.news["pharmacy-24h"],
  7: SERVICE_IMAGES[3],
};

/** One stand-in cover per podcast series. */
export const SERIES_COVERS: Record<string, string> = {
  health: DOCTOR_IMAGES[1],
  heart: TOPIC_IMAGES.heart.src,
  "little-ones": DEPARTMENT_IMAGES.pediatrics,
  pharmacist: TOPIC_IMAGES.medicines.src,
};
