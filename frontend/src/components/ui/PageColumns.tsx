type PageColumnsProps = {
  aside: React.ReactNode; // what the main part is read against: the last readings, the doctor's free times
  children: React.ReactNode;
};

// The two columns of a page about one thing: the record or the form, and beside it what helps to
// read or fill it in. The side column stays in view while a long form scrolls. On small screens it
// comes after the main part.
export function PageColumns({ aside, children }: PageColumnsProps) {
  return (
    <div className="grid animate-rise items-start gap-x-[4%] gap-y-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div className="min-w-0">{children}</div>
      <div className="flex min-w-0 flex-col gap-10 lg:sticky lg:top-6">{aside}</div>
    </div>
  );
}
