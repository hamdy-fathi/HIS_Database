import { RoomWalls } from "@/components/illustrations/RoomWalls";
import { cn } from "@/lib/cn";

type TourRoomProps = {
  wall: string; // the upper wall colour, e.g. "var(--color-desk)"
  focus: number; // x of what matters in the drawing, so narrow screens frame it (see LandingTour)
  title: string;
  titleAs?: "h1" | "h2";
  wideText?: boolean; // the waiting room's text sits in two columns above the chairs
  children: React.ReactNode; // the room's text below the title
  scene: React.ReactNode; // the drawing, on a 1440 × 800 grid with the floor at y = 730
};

// One room of the landing page's tour: painted walls, the drawing, and its words on the wall.
// The whole drawing always fits the window's height, so nothing in it can slide up under the header's
// signs. In a wide, short window the walls simply run on past the drawing's sides (overflow-visible).
export function TourRoom({ wall, focus, title, titleAs: Title = "h2", wideText = false, children, scene }: TourRoomProps) {
  return (
    <article className="relative h-full w-1/4 shrink-0 overflow-hidden text-ink motion-reduce:h-svh motion-reduce:min-h-150 motion-reduce:w-full" style={{ backgroundColor: wall }}>
      <svg data-focus={focus} viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className="absolute inset-0 size-full overflow-visible">
        <RoomWalls x={-3000} width={7440} dadoTop={520} floorTop={730} height={800} wall={wall} />
        {scene}
      </svg>
      {/* The end of the wall between this room and the next */}
      <div aria-hidden="true" className="absolute inset-y-0 right-0 w-3 bg-white motion-reduce:hidden" />
      <div
        className={cn(
          "absolute top-24 right-[5%] left-[3.4%] md:top-28 md:right-auto short:top-22",
          wideText ? "md:grid md:w-[76%] md:grid-cols-[auto_1fr] md:items-start md:gap-10" : "md:w-[min(43%,660px)] short:w-[38%]",
        )}
      >
        <Title className="font-display text-[clamp(2.6rem,min(6vw,10.5svh),6rem)] leading-[1.02] font-bold text-balance text-ink">
          {title}
        </Title>
        <div className="mt-4 flex max-w-[34rem] flex-col md:max-w-[min(34rem,38vw)] items-start gap-5 text-lg text-ink md:text-xl short:mt-3 short:gap-4 short:text-lg">{children}</div>
      </div>
    </article>
  );
}
