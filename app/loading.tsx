export default function Loading() {
  return (
    <main
      aria-live="polite"
      aria-busy="true"
      className="min-h-screen bg-[#F5EBD0] px-4 py-6 sm:px-8"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div className="h-9 w-36 animate-pulse rounded-xl bg-[#dfd0b7]" />
          <div className="h-10 w-10 animate-pulse rounded-full bg-[#dfd0b7]" />
        </div>
        <div className="mb-8 space-y-3">
          <div className="h-3 w-24 animate-pulse rounded bg-[#d8c6a8]" />
          <div className="h-8 w-64 max-w-full animate-pulse rounded-lg bg-[#dfd0b7]" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-[#e6d9c4]" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="min-h-44 rounded-[24px] border border-[#e2d3bb] bg-[#fffaf0] p-6 shadow-sm"
            >
              <div className="mb-6 h-11 w-11 animate-pulse rounded-2xl bg-[#eadfcf]" />
              <div className="mb-3 h-4 w-2/3 animate-pulse rounded bg-[#dfd0b7]" />
              <div className="h-3 w-full animate-pulse rounded bg-[#eee4d4]" />
              <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-[#eee4d4]" />
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-xs font-semibold text-[#76645b]">
          Loading the next page…
        </p>
      </div>
    </main>
  );
}
