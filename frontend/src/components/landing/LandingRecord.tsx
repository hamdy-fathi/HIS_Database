type LandingRecordProps = {
  chart: React.ReactNode; // the interactive record chart (patients module): the samples, then the kidney
};

// "Every record is a kidney": what the eight parts mean, on the department's wall. The words and the
// sample patients stand beside the kidney, so all of it fits on one laptop screen.
export function LandingRecord({ chart }: LandingRecordProps) {
  return (
    <section
      id="record"
      aria-labelledby="record-title"
      className="relative overflow-hidden bg-[linear-gradient(var(--color-wall)_0_calc(100%-90px),var(--color-rail)_0_calc(100%-80px),var(--color-dado)_0)] px-[5%] py-10 lg:py-12"
    >
      <div className="mx-auto grid max-w-[1340px] gap-x-[6%] gap-y-5 lg:grid-cols-[6fr_5fr] lg:grid-rows-[1fr_auto]">
        <div className="self-end">
          <h2 id="record-title" className="font-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[1.02] font-bold text-balance text-ink">
            Every record is a kidney
          </h2>
          <p className="mt-4 max-w-[36rem] text-lg text-ink lg:text-xl">
            Eight details sit around each patient. A recorded detail is filled in. A gap is something still missing, and
            you see it before you open the record.
          </p>
        </div>
        {chart}
      </div>
    </section>
  );
}
