"use client";

import type { Leaflet } from "@/lib/media";
import { useSite } from "../SiteContext";
import { useMedia } from "./parts";

export const PAGES = { en: (n: number) => `${n} pages`, ar: (n: number) => (n === 2 ? "صفحتان" : `${n} صفحات`) };
const Arrow = () => (
  <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
    <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />
  </svg>
);

/**
 * The leaflet as a PDF, beside its text on its own page, as the icon alone (`small`) on
 * its booklet, or as an underlined line (`line`) in the title card of its page. It becomes a link once the leaflet has its `file`.
 */
export function Download({ l, small, line }: { l: Leaflet; small?: boolean; line?: boolean }) {
  const { locale } = useSite();
  const m = useMedia();
  const props = { className: small ? "ldown ldown--small" : line ? "st__pdf" : "ldown" };
  const words = small ? (
    <Arrow />
  ) : (
    <>
      <span>
        <b>{m.leaflets.download}</b>
        <small>
          {PAGES[locale](l.pages)}, <bdi>{l.size}</bdi>
        </small>
      </span>
      <Arrow />
    </>
  );
  return l.file ? (
    <a {...props} href={l.file} download aria-label={`${m.leaflets.download}: ${l.title}`}>
      {words}
    </a>
  ) : (
    <span {...props} aria-hidden={small}>
      {words}
    </span>
  );
}
