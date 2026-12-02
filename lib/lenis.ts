"use client";

import type Lenis from "lenis";

/** How far the smooth scroll closes on its target each frame (Lenis `lerp`). */
export const LERP = 0.085;

/** The page's one smooth-scroll instance, for code that has to steer it frame by frame. */
let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};
export const getLenis = () => instance;
