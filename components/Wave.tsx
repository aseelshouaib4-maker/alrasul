"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";

const W = 1440; // viewBox width; stretched to the page width
const H = 160; // viewBox height; stretched to the CSS height
const N = 6; // spans across the width

/** Catmull-Rom through the points, written as cubic Béziers; closed along the bottom. */
function wave(ys: number[]) {
  const pts = ys.map((y, k) => [(k / N) * W, y]);
  // The fill runs a little past the bottom of the viewBox so no seam shows where it meets the next section.
  let d = `M0 ${H + 8}L0 ${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < N; k++) {
    const p0 = pts[Math.max(0, k - 1)];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[Math.min(N, k + 2)];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(
      p2[0] -
      (p3[0] - p1[0]) / 6
    ).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d}L${W} ${H + 8}Z`;
}
const shape = (phase: number, shift: number, gain: number) =>
  wave(Array.from({ length: N + 1 }, (_, k) => H - H * Math.min(0.96, gain * (0.22 + 0.5 * (0.5 + 0.5 * Math.sin(phase + shift + k * 0.95))))));

/**
 * The flowing edge: a wave that fills from its line down to its bottom, a
 * turquoise layer running just behind the front one. It flows on its own while
 * it is on screen and swells a little when the page is scrolled past it.
 * Place it at the bottom of one section or on top of the next; the front layer
 * takes the colour of whatever it leads into (`--wave` in CSS).
 */
export default function Wave({ className }: { className?: string }) {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const [back, front] = Array.from(root.current!.querySelectorAll("path"));
      let velocity = 0;
      let boost = 0;
      let phase = 0.6;
      let running = false;
      const tick = (_time: number, deltaMs: number) => {
        const dt = Math.min(0.05, deltaMs / 1000);
        velocity *= Math.exp(-dt * 5); // getVelocity only updates while scrolling
        boost += (Math.min(1, Math.abs(velocity) / 2600) - boost) * (1 - Math.exp(-dt * 4));
        phase += dt * (0.55 + boost * 1.7);
        back.setAttribute("d", shape(phase, 0.9, 1.12 + boost * 0.2));
        front.setAttribute("d", shape(phase, 0, 0.92 + boost * 0.2));
      };
      const run = (on: boolean) => {
        if (on === running) return;
        running = on;
        if (on) gsap.ticker.add(tick);
        else gsap.ticker.remove(tick);
      };
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => (velocity = self.getVelocity()),
        onToggle: (self) => run(self.isActive), // only works while it can be seen
      });
      run(st.isActive);
      return () => {
        st.kill();
        run(false);
      };
    });
  });

  return (
    <svg className={`wave ${className ?? ""}`} ref={root} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <path className="wave__back" d={shape(0.6, 0.9, 1.12)} />
      <path className="wave__front" d={shape(0.6, 0, 0.92)} />
    </svg>
  );
}
