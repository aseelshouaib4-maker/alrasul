"use client";

import { useRef } from "react";
import { gsap, useGSAP, ScrollTrigger, MOTION_OK } from "@/lib/gsap";

const W = 1440; // viewBox width; stretched to the page width
const H = 340; // viewBox height = CSS height, so vertical units are pixels
const N = 6; // spans across the width

/** Catmull-Rom through the points, written as cubic Béziers. */
function wave(ys: number[]) {
  const pts = ys.map((y, k) => [(k / N) * W, y]);
  let d = `M0 ${H}L0 ${pts[0][1].toFixed(1)}`;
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
  return `${d}L${W} ${H}Z`;
}

/**
 * The leading edge of the page as it rises over the fixed hero. At rest it is a
 * straight line. While the page moves, the edge lifts into a slow wave — a
 * turquoise layer running just ahead of the white one — and settles flat again
 * when the scroll stops or the hero is covered.
 */
export default function Hem() {
  const root = useRef<SVGSVGElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const [back, front] = Array.from(root.current!.querySelectorAll("path"));
      const hero = document.querySelector(".hero");
      if (!hero) return;
      let progress = 0;
      let velocity = 0;
      let amp = 0;
      let phase = 0;
      let awake = false;

      const tick = (_time: number, deltaMs: number) => {
        const dt = Math.min(0.05, deltaMs / 1000);
        velocity *= Math.exp(-dt * 5); // getVelocity only updates while scrolling
        // Height of the wave: an arch over the travel, plus a lift from speed.
        const arch = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, progress))), 0.75);
        // Tall enough to rise clear of the booking widget that sits on this edge.
        const target = arch * (150 + Math.min(1, Math.abs(velocity) / 2400) * 110);
        amp += (target - amp) * (1 - Math.exp(-dt * 5));
        phase += dt * (0.9 + Math.min(1, Math.abs(velocity) / 2400) * 1.6);
        const ys = (shift: number, gain: number) =>
          Array.from({ length: N + 1 }, (_, k) => H - amp * gain * (0.3 + 0.7 * (0.5 + 0.5 * Math.sin(phase + shift + k * 0.95))));
        back.setAttribute("d", wave(ys(0.9, 1.22)));
        front.setAttribute("d", wave(ys(0, 1)));
        if (amp < 0.4 && target < 0.4) {
          gsap.ticker.remove(tick);
          awake = false;
        }
      };
      const st = ScrollTrigger.create({
        trigger: hero,
        start: "top top",
        end: "bottom top",
        onUpdate: (self) => {
          progress = self.progress;
          velocity = self.getVelocity();
          if (!awake) {
            awake = true;
            gsap.ticker.add(tick);
          }
        },
      });
      return () => {
        st.kill();
        gsap.ticker.remove(tick);
      };
    });
  });

  const flat = `M0 ${H}H${W}Z`;
  return (
    <svg className="hem" ref={root} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
      <path className="hem__back" d={flat} />
      <path className="hem__front" d={flat} />
    </svg>
  );
}
