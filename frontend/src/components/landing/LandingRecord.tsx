type LandingRecordProps = {
  chart: React.ReactNode; // the interactive record chart (patients module)
};

// "Every record is a kidney": what the eight parts mean, on the department's wall.
export function LandingRecord({ chart }: LandingRecordProps) {
  return (
    <section
      id="record"
      aria-labelledby="record-title"
      className="relative scroll-mt-4 overflow-hidden bg-[linear-gradient(var(--color-wall)_0_calc(100%-150px),var(--color-rail)_0_calc(100%-140px),var(--color-dado)_0)] px-[5%] pt-24 pb-16"
    >
      <div className="mx-auto max-w-[1340px]">
        <h2 id="record-title" className="font-display text-[clamp(2.6rem,5.2vw,5rem)] leading-[1.02] font-bold text-ink">
          Every record is a kidney
        </h2>
        <p className="mt-5 mb-10 max-w-[34rem] text-xl text-ink">
          Eight details sit around each patient, like the eight parts drawn round the centre of a kidney. A recorded
          detail is filled in. A gap is something still missing, and you see it before you open the record.
        </p>
        {chart}
      </div>
    </section>
  );
}
