type LandingDoctorsProps = {
  children: React.ReactNode; // the doctors in their doorways (doctors module)
};

// The doctors' corridor. Centred like the team's doors below it, so one doctor, two or a full row
// all stand in the middle under the title.
export function LandingDoctors({ children }: LandingDoctorsProps) {
  return (
    <section id="doctors" aria-labelledby="doctors-title" className="scroll-mt-4 bg-room-green px-[5%] py-16 text-ink">
      <div className="mx-auto max-w-[1340px]">
        <h2 id="doctors-title" className="mb-9 text-center font-display text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-bold text-balance">
          The doctors you will meet
        </h2>
        {children}
      </div>
    </section>
  );
}
