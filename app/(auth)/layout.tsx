import IGMGlobeMark from "@/components/igm-globe-mark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-[#F5EBD0]">
      <header className="container flex h-20 items-center">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#30211D] text-sm font-black text-[#C49A55]">IGM</span>
          <span className="text-xs font-extrabold tracking-[.1em] sm:text-sm">INTER GLOBAL MARKETING</span>
        </Link>
      </header>
      <div className="container grid min-h-[calc(100vh-80px)] items-center gap-12 py-10 lg:grid-cols-2">
        <section className="hidden rounded-[32px] bg-[#30211D] p-12 text-[#F5EBD0] lg:block">
          <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#C49A55]">A World of Opportunities.</p>
          <h1 className="mt-6 max-w-lg text-5xl font-black leading-tight">Your next opportunity starts with a connection.</h1>
          <p className="mt-6 max-w-md leading-8 text-[#57443E]">Join a growing network for work, trade, services and business connections.</p>
          <div className="mt-12 h-1 w-24 rounded-full bg-[#7F011F]" />
        </section>
        <section className="mx-auto w-full max-w-md">{children}</section>
      </div>
    </main>
  );
}
