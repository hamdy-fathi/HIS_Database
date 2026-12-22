type BoardSectionProps = {
  title: string; // e.g. "Outcome"
  children: React.ReactNode; // the text, with its own line breaks
};

// One more line across a wide board: its heading under the person on the left, what was written
// under the details on the right. It fills the two columns of the board's own grid.
export function BoardSection({ title, children }: BoardSectionProps) {
  return (
    <section className="grid grid-cols-subgrid gap-y-1.5 border-t-2 border-field-line pt-5 lg:col-span-2">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <div className="max-w-[70ch] text-xl wrap-break-word whitespace-pre-line">{children}</div>
    </section>
  );
}
