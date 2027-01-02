"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 900px)";
/** Upright phones. Told by width alone, so an open keyboard never changes it. Same query in globals.css. */
export const PHONE = "(max-width: 559px)";
/** The sizes in between (tablets, phones on their side): the sections stay unpinned. */
export const BETWEEN = "(min-width: 560px) and (max-width: 899px)";

export { gsap, ScrollTrigger, useGSAP };
