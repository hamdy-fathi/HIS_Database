"use client"; // the rooms move sideways as you scroll, and the light outside changes with the day

import { useEffect, useRef } from "react";

type LandingTourProps = {
  children: React.ReactNode; // four <TourRoom>s, side by side
};

// Sky colours outside the windows through the walk: morning, midday, late afternoon, night.
const SKY = ["var(--color-sky-morning)", "var(--color-sky-noon)", "var(--color-sky-evening)", "var(--color-sky-night)"];

function mix(from: string, to: string, amount: number) {
  return `color-mix(in oklab, ${to} ${Math.round(amount * 100)}%, ${from})`;
}

// The landing page's walk through the department. The section is four screens tall; while you
// scroll through it, the rooms stay pinned and slide past, and the day goes by outside.
// With reduced motion the rooms simply stack, and nothing moves.
export function LandingTour({ children }: LandingTourProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");

    function update() {
      if (!section || !track) return;
      const box = section.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)));
      track.style.transform = still.matches ? "" : `translate3d(${-progress * 75}%, 0, 0)`;
      const sky =
        progress < 0.55 ? mix(SKY[0], SKY[1], progress / 0.55) : progress < 0.85 ? mix(SKY[1], SKY[2], (progress - 0.55) / 0.3) : mix(SKY[2], SKY[3], (progress - 0.85) / 0.15);
      section.style.setProperty("--sky", sky);
    }

    // Each room's drawing is framed on what matters in it: wide screens see the whole room, narrow
    // ones fill the screen with a column around the room's focus (data-focus, in drawing units).
    function frame() {
      const narrow = window.innerWidth < 760;
      const tall = window.innerWidth / window.innerHeight < 1.2;
      for (const drawing of section!.querySelectorAll<SVGSVGElement>("svg[data-focus]")) {
        const focus = Number(drawing.dataset.focus);
        drawing.setAttribute("viewBox", narrow ? `${focus - 380} -600 760 1400` : tall ? `${focus - 620} -200 1000 1000` : "0 0 1440 800");
        drawing.setAttribute("preserveAspectRatio", narrow || tall ? "xMidYMax slice" : "xMidYMax meet");
      }
      update();
    }

    frame();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", frame);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", frame);
    };
  }, []);

  return (
    <section ref={sectionRef} aria-label="A walk through the department" className="relative h-[480vh] motion-reduce:h-auto">
      <div className="sticky top-0 h-svh min-h-140 overflow-hidden motion-reduce:static motion-reduce:h-auto">
        <div ref={trackRef} className="flex h-full w-[400%] will-change-transform motion-reduce:w-full motion-reduce:flex-col">
          {children}
        </div>
      </div>
    </section>
  );
}
