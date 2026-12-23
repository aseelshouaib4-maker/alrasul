"use client";

import { useRouter } from "next/navigation";
import { motionOk } from "../media/parts";

let landed: (() => void) | null = null;
/** The bar stays above the travelling photo; it is named only for as long as that takes. */
const nameBar = (name: string) => document.querySelector<HTMLElement>(".nav")?.style.setProperty("view-transition-name", name);

/**
 * Following a link to a department, the photo beside it grows into that page's
 * opening (a view transition: app/departments.css). The name goes on the photo
 * as the link is followed, so only that one travels. Without view transitions,
 * with reduced motion, or on a click that opens a new tab, the link is a link.
 */
export function useCarry() {
  const router = useRouter();
  // Fetched as the pointer arrives, so the page is ready by the click.
  const onPointerEnter = (e: React.PointerEvent<HTMLAnchorElement>) => router.prefetch(e.currentTarget.pathname);
  const onClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    const link = e.currentTarget;
    const photo = link.querySelector<HTMLElement>("[data-carry]");
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !photo || !document.startViewTransition || !motionOk()) return;
    e.preventDefault();
    const to = link.pathname;
    // While developing, a page is built the first time it is asked for: wait for that before the screen is held still.
    if (process.env.NODE_ENV === "development") await fetch(to, { headers: { RSC: "1" } }).catch(() => {});
    document.querySelectorAll<HTMLElement>("[data-carry], .dh__photo, .dh__in, .dh__waves").forEach((el) => (el.style.viewTransitionName = "none"));
    photo.style.viewTransitionName = "dept-photo";
    nameBar("site-nav");
    document
      .startViewTransition(
        () =>
          new Promise<void>((done) => {
            landed = done;
            router.push(to);
          }),
      )
      .finished.catch(() => {})
      .then(() => nameBar("none"));
  };
  return { onClick, onPointerEnter };
}

/** Goes to a page while one element here (named by its `view-transition-name`) turns into its counterpart there; the page calls `land` once it is on screen. */
export async function travel(push: (to: string) => void, to: string, el: HTMLElement | null, name: string) {
  if (!el || !document.startViewTransition || !motionOk()) return push(to);
  if (process.env.NODE_ENV === "development") await fetch(to, { headers: { RSC: "1" } }).catch(() => {});
  el.style.viewTransitionName = name;
  document
    .startViewTransition(
      () =>
        new Promise<void>((done) => {
          landed = done;
          push(to);
        }),
    )
    .finished.catch(() => {});
}

/** The page arrived at calls this once it is on screen, at its top. */
export function land() {
  if (!landed) return;
  window.scrollTo(0, 0);
  nameBar("site-nav");
  landed();
  landed = null;
}

/** The big arrow that opens something: a white button's face on the card it belongs to (the card is the link). It points the way the page reads. */
export const Go = () => (
  <span className="go" aria-hidden>
    <svg viewBox="0 0 24 24">
      <path d="M3 12h18M14 5l7 7-7 7" />
    </svg>
  </span>
);
