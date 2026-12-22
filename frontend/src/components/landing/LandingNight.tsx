import { Doors } from "@/components/illustrations/Doors";
import { Person, type PersonFigure } from "@/components/illustrations/Person";

type LandingNightProps = {
  signIn: React.ReactNode; // the way in: sign in, or open the records when already signed in
};

// Lit windows and who is in them; dark windows are empty rooms.
const WINDOWS: { x: number; figure: PersonFigure | null }[] = [
  { x: 230, figure: { look: "hijab", skin: 1, cloth: 5, trousers: 1 } },
  { x: 350, figure: null },
  { x: 470, figure: { look: "long", skin: 3, cloth: 3, trousers: 1 } },
  { x: 900, figure: { look: "grey", skin: 2, cloth: 2, trousers: 2 } },
  { x: 1020, figure: null },
  { x: 1140, figure: { look: "short", skin: 4, cloth: 6, trousers: 3 } },
];

// The end of the landing page: the department at night, still open, and the way in.
export function LandingNight({ signIn }: LandingNightProps) {
  return (
    <section aria-labelledby="night-title" className="bg-night pt-16 text-center text-white [--color-key-hover:var(--color-white)] [--color-key:var(--color-sun)] [--color-on-key:var(--color-navy)]">
      <div className="flex flex-col items-center gap-8 px-[5%]">
        <h2 id="night-title" className="font-display text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-bold">
          The night shift is on
        </h2>
        {signIn}
      </div>
      <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="mt-8 block h-[min(420px,52vw)] min-h-60 w-full">
        <path
          d="M160 420V120h70V92h40v28h120V92h40v28h120V92h40v28h260V92h40v28h120V92h40v28h120V92h40v28h70v300z"
          fill="var(--color-facade)"
        />
        {WINDOWS.map((pane) => (
          <g key={pane.x}>
            <path
              d={`M${pane.x} 330v-90a40 40 0 0 1 80 0v90z`}
              fill={pane.figure ? "var(--color-lit)" : "var(--color-night-deep)"}
              stroke="var(--color-brick-deep)"
              strokeWidth={8}
            />
            {pane.figure && (
              <g transform={`translate(${pane.x + 40} 355) scale(.62)`}>
                <Person figure={pane.figure} pose="stand" />
              </g>
            )}
          </g>
        ))}
        <Doors x={720} floor={420} width={170} height={270} />
        <rect y={412} width={1440} height={8} fill="var(--color-night-deep)" />
      </svg>
    </section>
  );
}
