// The shape of a page while its data loads: a title, then table-like rows, so nothing jumps.
export function PageSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <p className="sr-only" role="status">
        Loading…
      </p>
      <div className="flex items-end gap-5">
        <div className="shimmer h-13 w-60 rounded-[4px]" />
        <div className="shimmer mb-1 h-5 w-72 max-w-full rounded-[4px]" />
      </div>
      <div className="flex flex-col gap-1">
        {Array.from({ length: 8 }, (_, row) => (
          <div key={row} className="flex items-center gap-4 rounded-[4px] px-3 py-3 odd:bg-zebra">
            <div className="shimmer h-13 w-11 rounded-t-full rounded-b-[4px]" />
            <div className="flex flex-1 flex-col gap-2">
              <div className="shimmer h-4 rounded-[4px]" style={{ width: `${34 - row * 2}%` }} />
              <div className="shimmer h-3 rounded-[4px]" style={{ width: `${14 + (row % 3) * 4}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
