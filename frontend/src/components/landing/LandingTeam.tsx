import { Doors } from "@/components/illustrations/Doors";
import { team } from "@/config/team";

// "Knock on any door": the four students who built HIS, each in their own doorway.
export function LandingTeam() {
  return (
    <section id="team" aria-labelledby="team-title" className="scroll-mt-4 bg-page px-[5%] py-24 text-center">
      <h2 id="team-title" className="font-display text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-bold text-ink">
        Knock on any door
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-xl text-ink">
        Four students built HIS for a Database Systems course: two on the frontend, two on the backend.
      </p>
      <ul className="mx-auto mt-12 grid max-w-300 grid-cols-2 gap-x-[3%] gap-y-10 lg:grid-cols-4">
        {team.map((member) => (
          <li key={member.name} className="flex flex-col items-center gap-1">
            <svg viewBox="0 0 260 330" role="img" aria-label={`Photo of ${member.name}`} className="mb-3 w-full max-w-64">
              <rect y={318} width={260} height={12} fill="var(--color-navy)" opacity={0.2} />
              <Doors x={130} floor={320} width={190} height={300} open>
                <image href={member.photo} x={-95} y={-232} width={190} height={232} preserveAspectRatio="xMidYMid slice" />
              </Doors>
            </svg>
            <p className="font-display text-2xl leading-tight font-bold text-ink">{member.name}</p>
            <p className="text-muted">{member.role}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
