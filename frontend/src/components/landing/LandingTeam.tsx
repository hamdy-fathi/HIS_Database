import Image from "next/image";
import { LandingSectionTitle } from "@/components/landing/LandingSectionTitle";
import { Icon } from "@/components/ui/Icon";
import { team } from "@/config/team";
import { cn } from "@/lib/cn";

// "The people behind HIS": one card per team member, with their photo and a teal (frontend)
// or amber (backend) role tag.
export function LandingTeam() {
  return (
    <section id="team" aria-labelledby="team-title" className="flex scroll-mt-6 flex-col gap-10">
      <LandingSectionTitle
        id="team-title"
        kicker="The team"
        title="The people behind HIS"
        description="Four students building HIS for the Database Systems course: two on the frontend, two on the backend."
      />
      <ul className="flex flex-wrap gap-5">
        {team.map((member, index) => (
          <li
            key={member.name}
            style={{ animationDelay: `${100 + index * 70}ms` }}
            className="flex flex-[1_1_14rem] animate-rise flex-col items-start gap-4.5 rounded-[22px] border border-line bg-surface px-6 py-6.5 shadow-card transition-[translate,box-shadow] duration-200 hover:-translate-y-0.75 hover:shadow-raised"
          >
            {/* The name is right below, so the photo's alt text adds nothing for screen readers. */}
            <Image
              src={member.photo}
              alt=""
              width={152}
              height={152}
              className="size-19 rounded-[20px] object-cover ring-1 ring-line"
            />
            <div className="flex flex-col gap-2.5">
              <h3 className="text-xl leading-tight font-extrabold text-ink">{member.name}</h3>
              <p
                className={cn(
                  "flex items-center gap-1.5 self-start rounded-full py-1 pr-3 pl-2.25 text-[13px] font-bold",
                  member.role === "Frontend" ? "bg-primary-soft text-primary-text" : "bg-amber-soft text-amber-text",
                )}
              >
                <Icon name={member.role === "Frontend" ? "monitor" : "server"} className="size-[15px]" />
                {member.role}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
