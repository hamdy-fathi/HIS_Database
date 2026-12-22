"use client"; // people walk in and out, and follow the row the pointer is on

import { useEffect, useRef, useState } from "react";
import { Chair } from "@/components/illustrations/Chair";
import { Doors } from "@/components/illustrations/Doors";
import { Person, type PersonFigure } from "@/components/illustrations/Person";
import { onPatientLeaving, onPatientStaying } from "@/modules/patients/waiting-room";

type Seat = { id: number; firstName: string; figure: PersonFigure };

type WaitingRoomStripProps = {
  seats: Seat[]; // the patients on this list page, in list order
  arrivingId: number | null; // just registered: walks in from the door to their chair
};

// The waiting room, folded into one strip of the header: a chair per patient on the page, each
// with their ID plate above, and the door on the right. Nothing here is needed to use the list;
// the table below holds the same people. Hidden where the header has no room for it.
const FLOOR = 146;
const SCALE = 0.56;
const DOOR_X = 1150;
const seatX = (index: number) => 470 + index * 66;
const place = (x: number, y = FLOOR) => `translate(${x}px, ${y}px) scale(${SCALE})`;
const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function WaitingRoomStrip({ seats, arrivingId }: WaitingRoomStripProps) {
  const [seated, setSeated] = useState(() => seats.filter((seat) => seat.id !== arrivingId));
  const [walker, setWalker] = useState<{ seat: Seat; from: number; to: number } | null>(() => {
    const index = seats.findIndex((seat) => seat.id === arrivingId);
    return index === -1 ? null : { seat: seats[index], from: DOOR_X, to: seatX(index) };
  });
  const [pointedId, setPointedId] = useState<string | null>(null);
  const walkerRef = useRef<SVGGElement>(null);

  // Walk across the room, rocking a little like a paper figure. Ends seated (arriving) or gone (leaving).
  useEffect(() => {
    const element = walkerRef.current;
    if (!walker || !element) return;
    const arriving = walker.to !== DOOR_X;
    const finish = () => {
      if (arriving) setSeated((current) => [...current, walker.seat]);
      setWalker(null);
    };
    if (prefersStill()) {
      finish();
      return;
    }
    const duration = 700;
    element.firstElementChild?.animate(
      [{ transform: "rotate(0)" }, { transform: "rotate(-3deg)" }, { transform: "rotate(0)" }, { transform: "rotate(3deg)" }, { transform: "rotate(0)" }],
      { duration: 300, iterations: duration / 300 },
    );
    const walk = element.animate(
      [{ transform: place(walker.from, FLOOR + 3) }, { transform: place(walker.to, FLOOR + 3) }],
      { duration, easing: "cubic-bezier(.4,.1,.5,1)", fill: "forwards", delay: arriving ? 150 : 0 },
    );
    walk.finished.then(finish, () => {});
    return () => walk.cancel();
  }, [walker]);

  // The delete dialog says who is leaving: they stand up and walk out while the record is deleted.
  useEffect(
    () =>
      onPatientLeaving((patientId) => {
        const index = seated.findIndex((seat) => seat.id === patientId);
        if (index === -1) return;
        setSeated((current) => current.filter((seat) => seat.id !== patientId));
        setWalker({ seat: seated[index], from: seatX(seats.findIndex((seat) => seat.id === patientId)), to: DOOR_X });
      }),
    [seated, seats],
  );

  // The database refused the delete: they come back to their chair.
  useEffect(
    () =>
      onPatientStaying((patientId) => {
        const seat = seats.find((candidate) => candidate.id === patientId);
        if (!seat) return;
        setWalker(null);
        setSeated((current) => (current.some((other) => other.id === patientId) ? current : [...current, seat]));
      }),
    [seats],
  );

  // The row the pointer or keyboard is on lifts its person and lights their plate.
  useEffect(() => {
    const follow = (event: Event) => {
      const row = (event.target as Element | null)?.closest?.("tr[data-row-key]");
      setPointedId(row?.getAttribute("data-row-key") ?? null);
    };
    document.addEventListener("pointerover", follow);
    document.addEventListener("focusin", follow);
    return () => {
      document.removeEventListener("pointerover", follow);
      document.removeEventListener("focusin", follow);
    };
  }, []);

  return (
    <svg viewBox="426 0 772 150" preserveAspectRatio="xMidYMax meet" className="block h-37.5 w-full @max-[560px]:hidden">
      {seats.map((seat, index) => (
        <g key={seat.id} style={{ transform: place(seatX(index)) }}>
          <Chair />
        </g>
      ))}
      {seats.map((seat, index) => {
        if (!seated.some((other) => other.id === seat.id)) return null;
        const isPointed = pointedId === String(seat.id);
        return (
          <g key={seat.id} style={{ transform: place(seatX(index)) }}>
            <g className="transition-transform duration-200" style={{ transform: isPointed ? "translateY(-8px)" : undefined }}>
              <Person figure={seat.figure} />
            </g>
            <g transform="translate(0 -160) scale(1.3)">
              <rect
                x={-37}
                y={-17}
                width={74}
                height={34}
                rx={3}
                fill={isPointed ? "var(--color-sun)" : "var(--color-plaque)"}
                stroke="var(--color-navy)"
                strokeWidth={1.5}
              />
              <text y={8} textAnchor="middle" className="font-display text-[21px] font-bold" fill="var(--color-navy)">
                {seat.id}
              </text>
            </g>
          </g>
        );
      })}
      <Doors x={DOOR_X} floor={FLOOR} width={58} height={92} open={walker !== null} />
      {walker && (
        <g ref={walkerRef} style={{ transform: place(walker.from, FLOOR + 3) }}>
          <g>
            <Person figure={walker.seat.figure} pose="stand" />
          </g>
        </g>
      )}
    </svg>
  );
}
