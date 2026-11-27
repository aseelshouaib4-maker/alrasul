/**
 * TEST IMAGES — stand-in photos to preview the layout with real imagery.
 * Replace each path with RAH's own photography (or remove to return to the
 * drawn placeholders). Files live in public/images/test/.
 */
const T = {
  maternity: "/images/test/maternity.jpg",
  emergency: "/images/test/emergency.jpg",
  room: "/images/test/room.jpg",
  surgery: "/images/test/surgery.jpg",
  certificate: "/images/test/certificate.png",
};

/** Featured services: Emergency, Cardiology, Maternity, Diagnostics, Surgery */
export const SERVICE_IMAGES = [T.emergency, T.room, T.maternity, T.maternity, T.surgery];

/** Prepare for your visit: one per step */
export const VISIT_IMAGES = [T.maternity, T.room, T.room, T.emergency, T.surgery, T.room];

/** Latest news: one per story */
export const NEWS_IMAGES = [T.room, T.emergency, T.surgery, T.maternity];

/** Achievements: the certificate shown inside every frame */
export const CERTIFICATE_IMAGE = T.certificate;
