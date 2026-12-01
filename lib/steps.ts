"use client";

import { gsap, ScrollTrigger } from "./gsap";

type StepsOptions = {
  trigger: Element | string;
  /** number of resting states, including the first */
  steps: number;
  /** scroll distance between two states, in % of the viewport height */
  stepVh?: number;
  /** called once each time the state changes; animations inside play on their own clock */
  onStep: (index: number, previous: number) => void;
  /** the site's smooth scroll, used to settle on a state once the scroll rests */
  scrollTo: (y: number, opts?: { duration?: number; onComplete?: () => void }) => void;
};

/**
 * A pinned stage with discrete states. Scrolling does not scrub anything: once
 * the scroll has moved a little past a state (the hysteresis), the next state is
 * triggered and its animation plays at its own speed. When the scroll comes to
 * rest, the page glides to that state's resting position, so every gesture ends
 * on a state and the next small scroll triggers the next one.
 *
 * There is no wheel gating: the page always scrolls natively, a long swipe can
 * pass several states, and nothing waits on an animation to finish.
 */
export function createSteps({ trigger, steps, stepVh = 55, onStep, scrollTo }: StepsOptions) {
  const last = steps - 1;
  const HYSTERESIS = 0.07; // ≈ 35px of travel: any deliberate scroll, but not a resting hand
  let current = 0;
  let settling = false;

  const set = (next: number) => {
    next = Math.max(0, Math.min(last, next));
    if (next === current) return;
    const previous = current;
    current = next;
    onStep(next, previous);
  };

  const settle = gsap.delayedCall(0.14, () => {
    // A timer alone can fire in the middle of a swipe if a frame runs long, so
    // wait for two real frames with no movement before taking over the scroll.
    const y = st.scroll();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!st.isActive) return;
        if (Math.abs(st.scroll() - y) > 1) return void settle.restart(true); // still moving: look again
        const target = st.start + ((st.end - st.start) * current) / last;
        if (Math.abs(y - target) < 2) return;
        settling = true;
        scrollTo(target, { duration: 0.6, onComplete: () => (settling = false) });
      }),
    );
  });
  settle.pause();

  // Any new gesture takes over from a glide in progress.
  const release = () => (settling = false);
  const events = ["wheel", "touchstart", "keydown"] as const;
  events.forEach((e) => window.addEventListener(e, release, { passive: true }));

  const st = ScrollTrigger.create({
    trigger,
    start: "top top",
    end: () => `+=${Math.round(innerHeight * (stepVh / 100) * last)}`,
    pin: true,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      if (settling) return;
      const raw = self.progress * last;
      set(self.direction > 0 ? Math.floor(raw + 1 - HYSTERESIS) : Math.ceil(raw - 1 + HYSTERESIS));
      settle.restart(true);
    },
    onLeave: () => set(last),
    onLeaveBack: () => set(0),
    // After a reload or resize part-way through, land on the nearest state.
    onRefresh: (self) => set(Math.round(self.progress * last)),
    onKill: () => {
      settle.kill();
      events.forEach((e) => window.removeEventListener(e, release));
    },
  });
  return st;
}
