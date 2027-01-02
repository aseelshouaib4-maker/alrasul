"use client";

import { gsap, ScrollTrigger } from "./gsap";
import { getLenis, LERP } from "./lenis";

type StepsOptions = {
  trigger: Element | string;
  /** number of resting states, including the first */
  steps: number;
  /** scroll distance between two states, in % of the viewport height */
  stepVh?: number;
  /** how far into the first step (0–1) a native scroll must go before it leaves the opening state */
  hold?: number;
  /** called once each time the state changes; animations inside play on their own clock */
  onStep: (index: number, previous: number) => void;
  /** the site's smooth scroll, used to carry the page to a state's resting position */
  scrollTo: (y: number, opts?: { duration?: number; onComplete?: () => void }) => void;
};

/* ---- travel: keep scrolling and the stages let you through ----
 * One deliberate gesture moves one state, however hard the swipe. But someone
 * who keeps scrolling wants to get somewhere, and stopping them at every state
 * is what made fast scrolling unbearable. So the wheel stream is watched for
 * the whole page, and "travel" starts when either
 *   - a new gesture begins within REPEAT_MS of the one before (flick, flick…), or
 *   - one gesture keeps going past SUSTAIN_MS without dying down (a mouse wheel
 *     spun on and on; a trackpad's inertia always falls away, so it never counts).
 * While travelling, no stage catches the page or swallows the wheel: the scroll
 * runs on and each stage's state follows the scroll position. Travel ends
 * TRAVEL_HOLD ms after the last wheel event, or when the direction turns; a
 * stage the page then rests in settles on its nearest state.
 * Shared by every stage, so the next stage does not catch a fast scroll either.
 */
const REPEAT_MS = 900;
const SUSTAIN_MS = 450;
const SUSTAIN_RATIO = 0.65; // the stream still runs at this share of its peak rate
const RATE_WINDOW = 160;
const TRAVEL_HOLD = 350;
const wheelLog = {
  installed: false,
  last: 0,
  sign: 0,
  start: 0, // when the current gesture began
  prevStart: -Infinity, // when the one before it began
  peak: 0,
  samples: [] as { t: number; d: number }[],
  until: 0,
};
export const isTravelling = () => performance.now() < wheelLog.until;

function trackWheel(e: WheelEvent) {
  if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
  const w = wheelLog;
  const now = performance.now();
  const abs = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
  const sign = Math.sign(e.deltaY);
  const turned = sign !== 0 && w.sign !== 0 && sign !== w.sign;
  const quiet = now - w.last > 140;
  w.last = now;
  if (sign) w.sign = sign;
  if (turned) {
    // A change of direction is a fresh start: it ends any travel and is never a repeat.
    w.until = 0;
    w.prevStart = -Infinity;
  }
  if (quiet || turned) {
    if (!turned) w.prevStart = w.start;
    w.start = now;
    w.peak = 0;
    w.samples.length = 0;
  }
  w.samples.push({ t: now, d: abs });
  while (w.samples.length && now - w.samples[0].t > RATE_WINDOW) w.samples.shift();
  const rate = w.samples.reduce((sum, x) => sum + x.d, 0);
  w.peak = Math.max(w.peak, rate);
  const repeat = quiet && !turned && now - w.prevStart < REPEAT_MS;
  const sustained = now - w.start > SUSTAIN_MS && rate >= SUSTAIN_RATIO * w.peak;
  if (repeat || sustained || now < w.until) w.until = now + TRAVEL_HOLD;
}

/**
 * A pinned stage with discrete states, where one scroll gesture moves exactly
 * one state — unless the visitor keeps scrolling (see "travel" above).
 *
 * Arriving: when a wheel scroll heads into the stage, the smooth scroll's goal
 * is moved to the stage's edge while the page is still on its way, so the stage
 * eases to a stop on the same curve as any other scroll — it is never stopped
 * dead or pulled back. The rest of that flick is swallowed.
 *
 * Inside: the first wheel event of a gesture is taken as a command (next or
 * previous). The state changes at once, its animation plays on its own clock,
 * and the page glides to that state's resting position. Everything else in the
 * same gesture — the rest of the swipe and its inertia — is swallowed, so a hard
 * swipe cannot run through several states. A new gesture is a pause in the wheel
 * stream, or a clear rise in it (a second swipe made over the first one's
 * inertia). At the first and last state the wheel is handed back to the page.
 *
 * Touch, keyboard and scrollbar scroll natively: there the state follows the
 * scroll position (with a little hysteresis) and the page settles on it at rest.
 * One swipe still moves one state at most, however far its inertia runs.
 */
export function createSteps({ trigger, steps, stepVh = 55, hold = 0, onStep, scrollTo }: StepsOptions) {
  // Registered once, before any stage's own listener, so it sees every wheel event
  // (a stage that swallows one stops it from reaching listeners added after it).
  if (!wheelLog.installed) {
    wheelLog.installed = true;
    window.addEventListener("wheel", trackWheel, { capture: true, passive: true });
  }
  const last = steps - 1;
  const HYSTERESIS = 0.07;
  let current = 0;
  let settling = false; // the page is being carried to a resting position: ignore the positions it passes
  let landing = false; // easing into the stage from outside
  let landedAt = 0;
  let swipeFrom: number | null = null; // the state the latest swipe began in; null once keys or a wheel take over

  const set = (next: number) => {
    next = Math.max(0, Math.min(last, next));
    if (next === current) return;
    const previous = current;
    current = next;
    onStep(next, previous);
  };
  // The first and last states rest just inside the stage, so it stays "in"
  // (and keeps taking the wheel) until you scroll on past either end.
  const rest = (i: number) => Math.max(st.start + 2, Math.min(st.end - 2, st.start + ((st.end - st.start) * i) / last));
  const glide = (i: number) => {
    landing = false;
    settling = true;
    scrollTo(rest(i), { duration: 0.7, onComplete: () => (settling = false) });
  };

  /* ---- wheel: one gesture, one state ---- */
  let gated = false;
  let gateAt = 0;
  let lastWheel = 0;
  let floor = Infinity; // smallest delta seen since the gate closed (inertia only falls)
  const gate = (abs = Infinity) => {
    gated = true;
    gateAt = performance.now();
    floor = abs;
  };
  const onWheel = (e: WheelEvent) => {
    if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // pinch-zoom, sideways
    if ((e.target as Element | null)?.closest?.("[data-lenis-prevent]")) return; // open dropdowns scroll themselves
    const now = performance.now();
    const quiet = now - lastWheel > 140;
    lastWheel = now;
    swipeFrom = null;
    const swallow = () => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    // Travelling: hand the wheel to the page and stop steering it.
    if (isTravelling()) {
      landing = settling = gated = false;
      return;
    }
    // Still easing into the stage: nothing may push the page past its edge.
    if (landing && !st.isActive) return swallow();
    if (!st.isActive) return;
    const abs = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 40 : 1);
    const rise = now - gateAt > 500 && abs > Math.max(floor * 4, floor + 40);
    if (gated && (quiet || rise)) gated = false;
    if (gated) {
      floor = Math.min(floor, abs);
      return swallow();
    }
    const next = current + (e.deltaY > 0 ? 1 : -1);
    if (next < 0 || next > last) return; // past either end: let the page scroll on
    swallow();
    set(next);
    gate(abs);
    glide(next);
  };
  window.addEventListener("wheel", onWheel, { capture: true, passive: false });

  /* ---- arriving on the wheel: ease to a stop at the stage's edge ---- */
  const land = (i: number) => {
    const lenis = getLenis();
    if (!lenis) return;
    landing = true;
    landedAt = performance.now();
    settling = true;
    gate();
    // The same move the smooth scroll makes for a wheel turn, with a nearer goal.
    lenis.scrollTo(rest(i), {
      programmatic: false,
      lerp: LERP,
      force: true,
      onComplete: () => {
        landing = false;
        settling = false;
      },
    });
  };
  const watch = () => {
    const lenis = getLenis();
    if (!lenis) return;
    if (landing) {
      if (performance.now() - landedAt > 3000) landing = settling = false; // never stay stuck
      return;
    }
    if (isTravelling()) return; // a fast scroll passes the stage's edges without being caught
    if (performance.now() - lastWheel > 300) return; // only a wheel scroll is steered; links and keys pass through
    const y = lenis.animatedScroll;
    const goal = lenis.targetScroll;
    if (current === 0 && y < st.start && goal > rest(0)) land(0);
    else if (current === last && y > st.end && goal < rest(last)) land(last);
  };
  gsap.ticker.add(watch);

  /* ---- native scrolling: follow the position, settle at rest ---- */
  let touching = false; // a finger resting on the screen still holds the page
  const settle = gsap.delayedCall(0.14, () => {
    if (touching) return void settle.restart(true);
    // A timer alone can fire in the middle of a swipe if a frame runs long, so
    // wait for two real frames with no movement before taking over the scroll.
    const y = st.scroll();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!st.isActive) return;
        if (isTravelling() || Math.abs(st.scroll() - y) > 1) return void settle.restart(true); // still moving: look again
        if (Math.abs(y - rest(current)) < 2) return;
        glide(current);
      }),
    );
  });
  settle.pause();
  const release = (e: Event) => {
    landing = settling = false;
    swipeFrom = e.type === "touchstart" ? current : null;
  };
  const onTouch = (e: TouchEvent) => (touching = e.touches.length > 0);
  const onTap = () => (swipeFrom = null); // a tap may carry the page any distance (a tick, a link)
  window.addEventListener("click", onTap, { capture: true });
  const touches = ["touchstart", "touchend", "touchcancel"] as const;
  touches.forEach((e) => window.addEventListener(e, onTouch, { passive: true }));
  const events = ["touchstart", "keydown"] as const;
  events.forEach((e) => window.addEventListener(e, release, { passive: true }));

  // Arrived in a single frame (a very short distance): ease back to the edge.
  // The stage is pinned by then, so this reads as the stage settling, not a jump.
  const arrive = (i: number) => {
    if (landing || isTravelling() || performance.now() - lastWheel > 250) return;
    land(i);
  };

  const st = ScrollTrigger.create({
    trigger,
    start: "top top",
    end: () => `+=${Math.round(innerHeight * (stepVh / 100) * last)}`,
    pin: true,
    invalidateOnRefresh: true,
    onEnter: () => arrive(0),
    onEnterBack: () => arrive(last),
    onUpdate: (self) => {
      if (settling) return;
      const raw = self.progress * last;
      // A swipe that brings the stage in runs on a little: the opening stays for it.
      if (current === 0 && raw < hold) return void settle.restart(true);
      const next = self.direction > 0 ? Math.floor(raw + 1 - HYSTERESIS) : Math.ceil(raw - 1 + HYSTERESIS);
      set(swipeFrom === null ? next : Math.max(swipeFrom - 1, Math.min(swipeFrom + 1, next)));
      settle.restart(true);
    },
    onLeave: () => set(last),
    onLeaveBack: () => set(0),
    // After a reload or resize part-way through, land on the nearest state.
    onRefresh: (self) => set(Math.round(self.progress * last)),
    onKill: () => {
      settle.kill();
      gsap.ticker.remove(watch);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("click", onTap, { capture: true });
      events.forEach((e) => window.removeEventListener(e, release));
      touches.forEach((e) => window.removeEventListener(e, onTouch));
    },
  });
  /** Jump straight to a state (a click), gliding the page to its resting position. */
  const go = (i: number) => {
    set(i);
    glide(Math.max(0, Math.min(last, i)));
  };
  return Object.assign(st, { go });
}
