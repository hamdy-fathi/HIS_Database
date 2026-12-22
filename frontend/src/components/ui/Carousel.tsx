"use client"; // the Previous and Next buttons follow where the row has been scrolled to

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type CarouselProps = {
  label: string; // what is in it, e.g. "Doctors"
  controlsClassName?: string; // where the buttons sit, e.g. beside the section's title
  children: React.ReactNode; // the <li>s, all as wide as each other, with "shrink-0 snap-start"
};

type Position = { first: number; last: number; total: number };

// A row of items that scrolls sideways by itself, however many there are: swipe it, scroll it, use
// the arrow keys when it has the focus, or press the buttons. It never moves on its own. When
// everything fits, the items are centred and the buttons are not shown.
export function Carousel({ label, controlsClassName, children }: CarouselProps) {
  const rowRef = useRef<HTMLUListElement>(null);
  const [{ first, last, total }, setPosition] = useState<Position>({ first: 1, last: 0, total: 0 });

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    // The items whose middle is inside the row are the ones being looked at.
    function update() {
      const edges = row!.getBoundingClientRect();
      const visible = Array.from(row!.children, (item) => {
        const box = item.getBoundingClientRect();
        const middle = box.left + box.width / 2;
        return middle > edges.left && middle < edges.right;
      });
      setPosition({ first: visible.indexOf(true) + 1, last: visible.lastIndexOf(true) + 1, total: visible.length });
    }

    const observer = new ResizeObserver(update); // also runs once at the start
    observer.observe(row);
    row.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, []);

  function move(direction: 1 | -1) {
    const row = rowRef.current;
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row?.scrollBy({ left: direction * row.clientWidth * 0.95, behavior: isStill ? "auto" : "smooth" });
  }

  const steps = [
    { label: "Previous", icon: "chevronLeft", direction: -1, isAtEnd: first <= 1 },
    { label: "Next", icon: "chevronRight", direction: 1, isAtEnd: last >= total },
  ] as const;

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label}>
      <ul
        ref={rowRef}
        tabIndex={0}
        className="flex snap-x snap-mandatory justify-center-safe gap-6 overflow-x-auto overscroll-x-contain pb-3 [scrollbar-width:none] lg:gap-8"
      >
        {children}
      </ul>
      {last - first + 1 < total && (
        <div className={cn("mt-5 flex items-center justify-between gap-5", controlsClassName)}>
          <p aria-live="polite" className="font-semibold">
            {first === last ? first : `${first} to ${last}`} of {total}
          </p>
          <div className="flex gap-2">
            {steps.map((step) => (
              // aria-disabled, not disabled: at the end of the row the button keeps the keyboard focus.
              <button
                key={step.label}
                type="button"
                aria-label={`${step.label} ${label.toLowerCase()}`}
                aria-disabled={step.isAtEnd}
                onClick={() => !step.isAtEnd && move(step.direction)}
                className="keyline grid size-12 cursor-pointer place-items-center rounded-[4px] bg-sign text-on-sign transition-colors hover:bg-door aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-sign"
              >
                <Icon name={step.icon} className="size-5" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
