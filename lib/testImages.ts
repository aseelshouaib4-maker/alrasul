/**
 * TEST IMAGES — stand-in photos to preview the layout with real imagery.
 * Replace each path with RAH's own photography. Files live in public/images/.
 */
const T = {
  hospital: "/images/hospital-photo.webp",
  maternity: "/images/test/maternity.jpg",
  emergency: "/images/test/emergency.jpg",
  room: "/images/test/room.jpg",
  surgery: "/images/test/surgery.jpg",
  certificate: "/images/test/certificate.png",
};

/** Hero slider: one per slide */
export const HERO_IMAGES = [T.hospital, T.emergency, T.surgery];

/** Featured services: Emergency, Cardiology, Maternity, Diagnostics, Surgery */
export const SERVICE_IMAGES = [T.emergency, T.room, T.maternity, T.maternity, T.surgery];

/** Latest news: one per story */
export const NEWS_IMAGES = [T.room, T.emergency, T.surgery, T.maternity];

/** Achievements: the certificate shown for every entry (465 × 659) */
export const CERTIFICATE_IMAGE = T.certificate;
