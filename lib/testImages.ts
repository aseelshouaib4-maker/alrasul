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
 * on every Media page it appears on. Articles and podcast episodes are set in
 * type, and the podcast's cover is drawn from the brand's own elements.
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
  blogs: {
    "questions-for-your-doctor": A.elderCare,
    "caring-at-home": A.hands,
    "night-shift": A.nurse,
    "first-time-visitor": A.lobby,
  } as Record<string, string>,
  videos: {
    "inside-nicu": T.newborn,
    "before-surgery": A.emptyTheatre,
    "heart-attack-signs": A.elderCare,
    "mri-prep": T.scanner,
    "diabetes-habits": A.director,
    "emergency-day": T.emergency,
    "safe-theatre": A.theatre,
    "icu-visit": A.ward,
  } as Record<string, string>,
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
/** Which part of a position's photo its card shows. */
export const CAREERS_FOCUS: Record<string, string> = { "icu-nurse": "50% 0%", "lab-tech": "50% 46%", midwife: "50% 40%", pharmacist: "70% 30%", biomedical: "100% 50%" };
/** A photo shown from its top only on the large card, taller than its frame: this one has a name sewn on the uniform, lower down. */
export const CAREERS_TALL: Record<string, string> = { "icu-nurse": "164%" };

/** Patient portal: the hospital, beside the log-in (the banner's photo; FOCUS there is the whole building). */
export const PORTAL_PHOTO = T.hospital;

/**
 * Doctors page: one portrait per doctor, in the order of lib/ourDoctors.ts,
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
