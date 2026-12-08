// The shape of a page while its data loads: a title and a table-like card, so nothing jumps.
export function PageSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <p className="sr-only" role="status">
        Loading…
      </p>
      <div className="flex flex-col gap-3">
        <div className="shimmer h-11 w-64 rounded-[10px]" />
        <div className="shimmer h-4 w-80 max-w-full rounded-lg" />
      </div>
      <div className="overflow-hidden rounded-[18px] border border-line bg-surface shadow-card">
        <div className="bg-surface-2 px-5 py-4">
          <div className="shimmer h-3 w-44 rounded-lg" />
        </div>
        {Array.from({ length: 6 }, (_, row) => (
          <div key={row} className="flex items-center gap-3.5 border-t border-line-2 px-5 py-3.5">
            <div className="shimmer size-10 rounded-xl" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="shimmer h-3 rounded-lg" style={{ width: `${38 - row * 3}%` }} />
              <div className="shimmer h-2.5 rounded-lg" style={{ width: `${22 + (row % 3) * 4}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
