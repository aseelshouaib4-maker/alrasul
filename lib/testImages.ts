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

/** One per About chapter, in CHAPTERS order: the photo behind the chapter's banner. */
export const CHAPTER_IMAGES = [R.building, A.elderCare, A.ward, A.redStethoscope, A.nurse, A.hands];

export const ABOUT_IMAGES = {
  overview: { story: A.lobby, storySmall: A.bedside, director: A.director },
  mission: [A.bedside, A.screen],
  numbers: { glance: [A.lab, A.emptyTheatre], people: A.surgeons },
  /** The Heart Center's spaces, one each: the team, the cath labs, the cardiac theatre, the cardiac care unit */
  heart: { center: [R.team, R.cathLab, A.theatre, A.ward], stats: R.cathLab },
  /** Patient safety goals, one each: identification, communication, medicines, surgery, infection, falls */
  quality: [A.bedside, A.screen, A.pharmacist, A.theatre, A.labCoat, A.elderCare],
};

/** Where a stand-in's subject sits, for photos whose subject is off-centre (CSS object-position). */
export const FOCUS: Record<string, string> = {
  [A.redStethoscope]: "80% 50%",
  [R.building]: "60% 50%", // the sign and logo, right of centre
  [R.emergency]: "75% 50%", // the staff behind the desk, right of centre
  [R.maternity]: "50% 30%", // the nurse's face and the baby
  [R.team]: "50% 40%", // the monitor and the team below it
};
