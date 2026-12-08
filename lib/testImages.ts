/**
 * TEST IMAGES — stand-in photos to preview the layout with real imagery.
 * Replace each path with RAH's own photography. Local files live in
 * public/images/; the two Unsplash photos (free licence) load from their CDN.
 */
const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?w=2000&q=80&auto=format&fit=crop`;

const T = {
  hospital: "/images/hospital-photo.webp",
  emergency: "/images/test/emergency.jpg",
  room: "/images/test/room.jpg",
  surgery: "/images/test/surgery.jpg",
  certificate: "/images/test/certificate.png",
  newborn: unsplash("1626296420799-bea4a6be3eca"), // a sleeping newborn in a knit cap
  scanner: unsplash("1666214280352-db292c05fd80"), // a scanner room
};

/** Hero slider: one per slide */
export const HERO_IMAGES = [T.hospital, T.emergency, T.surgery];

/** Featured services: Emergency, Cardiology, Maternity, Diagnostics, Surgery — one photo each */
export const SERVICE_IMAGES = [T.emergency, T.room, T.newborn, T.scanner, T.surgery];

/** Latest news: one per story. No pregnancy (belly) photos anywhere on the site. */
export const NEWS_IMAGES = [T.room, T.emergency, T.surgery, T.newborn];

/**
 * Achievements: one sample certificate per entry (465 × 659), so the swap
 * between them can be judged. Generic, marked "sample", no real body's branding.
 */
export const CERTIFICATE_IMAGES = [1, 2, 3, 4].map((n) => `/images/test/cert-${n}.svg`);
